"""Keras MLP uzmanlık tahmin modelini uygulama başlangıcında belleğe yükleyen servis."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any

# TensorFlow C++ başlangıç loglarını azalt
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

import numpy as np
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import ROOT_DIR
from app.models.simulation import SimulationSession
from app.models.user import User, UserProgress
from app.schemas.prediction import (
    OperatorYetkinlikGirdisi,
    UzmanlikSinifOlasiligi,
    UzmanlikTahminIstegi,
    UzmanlikTahminYaniti,
)

ARTIFACTS_DIR = ROOT_DIR / "ml" / "artifacts"
DEFAULT_MODEL_PATH = ARTIFACTS_DIR / "role_mlp.keras"
DEFAULT_SCALER_PATH = ARTIFACTS_DIR / "scaler_params.json"
DEFAULT_LABEL_MAP_PATH = ARTIFACTS_DIR / "label_map.json"

EXPECTED_FEATURES = [
    "veri_kalitesi",
    "model_izleme",
    "prompt_muhendisligi",
    "etik_guvenlik",
    "ipucu_kullanim_orani",
]


@dataclass
class LoadedMLPBundle:
    """Bellekte tekil (singleton) tutulan Keras modeli, ölçekleyici ve sınıf bilgileri."""

    model: Any
    mean: np.ndarray
    std: np.ndarray
    classes: dict[int, dict[str, Any]]


_mlp_bundle: LoadedMLPBundle | None = None


def load_mlp_artifacts(
    model_path: Path = DEFAULT_MODEL_PATH,
    scaler_path: Path = DEFAULT_SCALER_PATH,
    label_map_path: Path = DEFAULT_LABEL_MAP_PATH,
    *,
    force_reload: bool = False,
) -> LoadedMLPBundle:
    """FastAPI lifespan açılışında eğitilmiş Keras modelini ve JSON parametrelerini belleğe yükler."""
    global _mlp_bundle
    if _mlp_bundle is not None and not force_reload:
        return _mlp_bundle

    missing = [str(p.name) for p in (model_path, scaler_path, label_map_path) if not p.exists()]
    if missing:
        raise RuntimeError(
            f"MLP model artefaktları eksik ({', '.join(missing)}). "
            "Lütfen önce 'python ml/train_mlp.py' komutunu çalıştırın."
        )

    import tensorflow as tf

    scaler_raw = json.loads(scaler_path.read_text(encoding="utf-8"))
    label_raw = json.loads(label_map_path.read_text(encoding="utf-8"))

    if scaler_raw.get("feature_names") != EXPECTED_FEATURES:
        raise RuntimeError("Ölçekleyici özellik sırası beklenen yetkinlik vektörüyle uyuşmuyor.")

    mean = np.array(scaler_raw["mean"], dtype=np.float32)
    std = np.array(scaler_raw["std"], dtype=np.float32)
    std = np.where(std < 1e-6, 1.0, std)

    raw_classes = label_raw.get("classes", {})
    classes = {int(idx): meta for idx, meta in raw_classes.items()}
    if not classes:
        raise RuntimeError("Sınıf etiket haritası (label_map.json) boş veya geçersiz.")

    model = tf.keras.models.load_model(model_path, compile=False)
    _mlp_bundle = LoadedMLPBundle(
        model=model,
        mean=mean,
        std=std,
        classes=classes,
    )
    return _mlp_bundle


def get_loaded_mlp_bundle() -> LoadedMLPBundle:
    """Bellekteki yüklü MLP model paketini döndürür; yüklenmemişse güvenli hata fırlatır."""
    if _mlp_bundle is None:
        try:
            return load_mlp_artifacts()
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Uzmanlık tahmin modeli şu anda hazır değil. Lütfen daha sonra tekrar deneyin.",
            ) from exc
    return _mlp_bundle


def predict_from_metrics(metrics: OperatorYetkinlikGirdisi) -> tuple[dict[str, Any], list[UzmanlikSinifOlasiligi], float]:
    """5 boyutlu yetkinlik vektörünü normalize ederek Keras MLP üzerinden olasılık dağılımı üretir."""
    bundle = get_loaded_mlp_bundle()

    raw_vector = np.array(
        [
            [
                metrics.veri_kalitesi,
                metrics.model_izleme,
                metrics.prompt_muhendisligi,
                metrics.etik_guvenlik,
                metrics.ipucu_kullanim_orani,
            ]
        ],
        dtype=np.float32,
    )
    normalized = (raw_vector - bundle.mean) / bundle.std

    # Tekil çıkarımda model(tensor, training=False) çağrısı predict() döngüsünden daha hızlıdır
    probs_tensor = bundle.model(normalized, training=False)
    probs = np.asarray(probs_tensor, dtype=np.float64)[0]

    # Sayısal kararlılık için olasılıkları normalize et
    prob_sum = float(np.sum(probs))
    if prob_sum > 0:
        probs = probs / prob_sum

    distribution: list[UzmanlikSinifOlasiligi] = []
    for class_idx, class_meta in sorted(bundle.classes.items()):
        prob_val = float(np.clip(probs[class_idx], 0.0, 1.0))
        distribution.append(
            UzmanlikSinifOlasiligi(
                uzmanlik_kodu=str(class_meta["code"]),
                uzmanlik_rolu=str(class_meta["role_name"]),
                olasilik=round(prob_val, 4),
                olasilik_yuzde=round(prob_val * 100.0, 2),
            )
        )

    # En yüksek olasılıklı uzmanlığı en başa sırala
    distribution.sort(key=lambda item: item.olasilik, reverse=True)
    top_idx = int(np.argmax(probs))
    top_meta = bundle.classes[top_idx]
    top_prob = float(np.clip(probs[top_idx], 0.0, 1.0))
    return top_meta, distribution, top_prob


def _aggregate_user_metrics(
    db: Session,
    user: User,
) -> tuple[OperatorYetkinlikGirdisi, int]:
    """Kullanıcının tamamladığı kriz oturumlarından ortalama 4 yetkinlik puanını ve ipucu oranını hesaplar."""
    completed_sessions = (
        db.query(SimulationSession)
        .filter(
            SimulationSession.user_id == user.id,
            SimulationSession.status == "completed",
        )
        .all()
    )

    valid_sessions = [
        s
        for s in completed_sessions
        if s.score_data is not None
        and s.score_model is not None
        and s.score_prompt is not None
        and s.score_ethics is not None
    ]

    if not valid_sessions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uzmanlık tahmini yapılabilmesi için en az bir kriz simülasyonunu tamamlamanız gerekiyor.",
        )

    count = len(valid_sessions)
    avg_data = round(sum(float(s.score_data or 0.0) for s in valid_sessions) / count, 2)
    avg_model = round(sum(float(s.score_model or 0.0) for s in valid_sessions) / count, 2)
    avg_prompt = round(sum(float(s.score_prompt or 0.0) for s in valid_sessions) / count, 2)
    avg_ethics = round(sum(float(s.score_ethics or 0.0) for s in valid_sessions) / count, 2)

    # Her oturumda en fazla 3 ipucu kademesi bulunduğundan oran unlocked_hint_level / 3.0 olarak hesaplanır
    avg_hint_ratio = round(
        sum(min(3, max(0, int(s.unlocked_hint_level))) / 3.0 for s in valid_sessions) / count,
        4,
    )

    return (
        OperatorYetkinlikGirdisi(
            veri_kalitesi=avg_data,
            model_izleme=avg_model,
            prompt_muhendisligi=avg_prompt,
            etik_guvenlik=avg_ethics,
            ipucu_kullanim_orani=min(1.0, max(0.0, avg_hint_ratio)),
        ),
        count,
    )


def _update_user_recommended_specialty(
    db: Session,
    user: User,
    specialty_name: str,
) -> None:
    """Tahmin edilen uzmanlık rolünü öğrencinin UserProgress kaydına ORM ile yazar."""
    progress = user.progress
    if progress is None:
        progress = db.query(UserProgress).filter(UserProgress.user_id == user.id).first()
    if progress is None:
        progress = UserProgress(user_id=user.id)
        db.add(progress)

    progress.recommended_specialty = specialty_name
    db.commit()


def generate_specialty_prediction(
    *,
    db: Session,
    current_user: User,
    payload: UzmanlikTahminIstegi | None = None,
) -> UzmanlikTahminYaniti:
    """Kullanıcının geçmiş simülasyon puanları veya gönderdiği özel metriklerle uzmanlık tahmini yapar."""
    if payload is not None and payload.has_custom_scores:
        assert payload.veri_kalitesi is not None
        assert payload.model_izleme is not None
        assert payload.prompt_muhendisligi is not None
        assert payload.etik_guvenlik is not None
        metrics = OperatorYetkinlikGirdisi(
            veri_kalitesi=payload.veri_kalitesi,
            model_izleme=payload.model_izleme,
            prompt_muhendisligi=payload.prompt_muhendisligi,
            etik_guvenlik=payload.etik_guvenlik,
            ipucu_kullanim_orani=(
                payload.ipucu_kullanim_orani
                if payload.ipucu_kullanim_orani is not None
                else 0.0
            ),
        )
        crisis_count = 0
        source = "ozel_girdi"
        profile_updated = False
    else:
        metrics, crisis_count = _aggregate_user_metrics(db, current_user)
        source = "kullanici_gecmisi"
        profile_updated = True

    top_meta, distribution, top_prob = predict_from_metrics(metrics)
    recommended_role = str(top_meta["role_name"])

    if profile_updated:
        _update_user_recommended_specialty(db, current_user, recommended_role)

    return UzmanlikTahminYaniti(
        onerilen_uzmanlik=recommended_role,
        uzmanlik_kodu=str(top_meta["code"]),
        guven_skoru=round(top_prob, 4),
        guven_yuzdesi=round(top_prob * 100.0, 2),
        aciklama=str(top_meta["description"]),
        odak_alanlari=list(top_meta.get("focus_areas", [])),
        olasilik_dagilimi=distribution,
        kullanilan_metrikler=metrics,
        veri_kaynagi=source,  # type: ignore[arg-type]
        degerlendirilen_kriz_sayisi=crisis_count,
        profil_guncellendi=profile_updated,
    )
