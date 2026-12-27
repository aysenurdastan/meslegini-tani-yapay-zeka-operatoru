"""Yapay Zeka Operatörü uzmanlık tahmini için dengeli sentetik veri seti üreticisi."""

from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any

import numpy as np

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"
DATASET_PATH = ARTIFACTS_DIR / "operator_dataset.csv"
LABEL_MAP_PATH = ARTIFACTS_DIR / "label_map.json"

FEATURE_NAMES: list[str] = [
    "veri_kalitesi",
    "model_izleme",
    "prompt_muhendisligi",
    "etik_guvenlik",
    "ipucu_kullanim_orani",
]

# 5 hedef Yapay Zeka Operatörü uzmanlık sınıfı ve Türkçe açıklamaları
SPECIALTY_CATALOG: dict[int, dict[str, Any]] = {
    0: {
        "id": 0,
        "code": "veri_uzmani",
        "role_name": "Veri Kalitesi ve Hazırlık Uzmanı",
        "description": (
            "Veri temizleme, etiket doğrulama ve bozuk veri karantinası adımlarında "
            "yüksek doğrulukla çalışan veri hattı uzmanlığıdır."
        ),
        "focus_areas": [
            "Otomatik veri kalite kontrolleri ve anomali tespiti",
            "Eğitim verisi tekilleştirme ve şema doğrulama",
            "Etiket tutarlılığı ve veri versiyonlama",
        ],
    },
    1: {
        "id": 1,
        "code": "model_izleme_operatoru",
        "role_name": "Model İzleme ve MLOps Operatörü",
        "description": (
            "Canlı sistemlerde performans düşüşü (drift), gecikme artışları ve "
            "güvenli geri dönüş (rollback) süreçlerini yöneten operasyon uzmanlığıdır."
        ),
        "focus_areas": [
            "Canlı doğruluk ve veri sapması (drift) panelleri",
            "Yedek kural (fallback) ve sürüm geri alma prosedürleri",
            "Yanıt süresi (latency) ve servis sürekliliği takibi",
        ],
    },
    2: {
        "id": 2,
        "code": "prompt_uzmani",
        "role_name": "Prompt ve Yanıt Kalite Uzmanı",
        "description": (
            "Üretken yapay zeka sistemlerinde net yönerge tasarımı, halüsinasyon önleme "
            "ve kurum diline uygun yanıt denetiminde öne çıkan uzmanlıktır."
        ),
        "focus_areas": [
            "Sistem talimatı (system prompt) sınırlandırma teknikleri",
            "Halüsinasyon ve kaynak doğrulama testleri",
            "Prompt enjeksiyonuna karşı girdi/çıktı filtreleme",
        ],
    },
    3: {
        "id": 3,
        "code": "etik_guvenlik_denetcisi",
        "role_name": "Yapay Zeka Etik ve Güvenlik Denetçisi",
        "description": (
            "Kişisel verilerin korunması (KVKK), veri maskeleme, önyargı analizi "
            "ve güvenli yapay zeka uyumluluğunda uzmanlaşmış roldür."
        ),
        "focus_areas": [
            "Kişisel veri (PII) maskeleme ve KVKK denetimi",
            "Algoritmik adillik ve önyargı (bias) testleri",
            "Güvenlik günlükleri ve erişim sınırları kontrolü",
        ],
    },
    4: {
        "id": 4,
        "code": "kidemli_kriz_operatoru",
        "role_name": "Kıdemli Kriz ve Otonom Sistem Operatörü",
        "description": (
            "Dört temel operatörlük boyutunda dengeli yüksek başarı gösteren ve "
            "düşük ipucu bağımlılığıyla karmaşık krizleri bağımsız çözen lider roldür."
        ),
        "focus_areas": [
            "Çok boyutlu üretim krizlerinde uçtan uca kök neden analizi",
            "Bağımsız olay müdahalesi ve operasyonel liderlik",
            "Veri, model, prompt ve güvenlik katmanları arası koordinasyon",
        ],
    },
}


def _generate_specialist_samples(
    rng: np.random.Generator,
    dominant_idx: int,
    count: int,
) -> np.ndarray:
    """Belirli bir yetkinlik boyutunun baskın olduğu uzman sınıf örnekleri üretir."""
    samples = np.zeros((count, 5), dtype=np.float32)

    # Örneklerin %82'si belirgin uzman, %18'i çok boyutlu ancak yüksek ipucu kullanan profil
    guided_high_count = int(count * 0.18)
    standard_count = count - guided_high_count

    # 1) Belirgin tek boyutlu uzman örnekleri
    for col in range(4):
        if col == dominant_idx:
            samples[:standard_count, col] = np.clip(
                rng.normal(loc=83.0, scale=8.5, size=standard_count), 62.0, 100.0
            )
        else:
            samples[:standard_count, col] = np.clip(
                rng.normal(loc=54.0, scale=12.5, size=standard_count), 15.0, 77.0
            )

    # Baskın boyutun diğer boyutlardan anlamlı farkla önde olmasını sağla (gerçekçi sınır gürültüsüyle)
    other_cols = [c for c in range(4) if c != dominant_idx]
    max_others = np.max(samples[:standard_count, other_cols], axis=1)
    margin = rng.normal(loc=11.0, scale=4.0, size=standard_count)
    samples[:standard_count, dominant_idx] = np.clip(
        np.maximum(samples[:standard_count, dominant_idx], max_others + margin),
        58.0,
        100.0,
    )
    samples[:standard_count, 4] = np.clip(
        rng.beta(a=2.0, b=2.2, size=standard_count), 0.0, 1.0
    )

    # 2) Tüm puanları yüksek fakat ipucu kullanım oranı yüksek olan (otonom sınıftan ayrışan) örnekler
    base_high = rng.normal(loc=80.0, scale=5.5, size=(guided_high_count, 4))
    base_high[:, dominant_idx] += rng.uniform(5.0, 13.0, size=guided_high_count)
    samples[standard_count:, :4] = np.clip(base_high, 65.0, 100.0)
    samples[standard_count:, 4] = np.clip(
        rng.uniform(0.48, 1.0, size=guided_high_count), 0.45, 1.0
    )

    return np.round(samples, 4)


def _generate_autonomous_senior_samples(
    rng: np.random.Generator,
    count: int,
) -> np.ndarray:
    """4 boyutta dengeli yüksek puan ve düşük ipucu oranına sahip kıdemli operatör örnekleri üretir."""
    samples = np.zeros((count, 5), dtype=np.float32)

    center = rng.uniform(79.0, 94.0, size=(count, 1))
    spread = rng.normal(loc=0.0, scale=3.6, size=(count, 4))
    scores = np.clip(center + spread, 73.0, 100.0)

    samples[:, :4] = scores
    # Düşük ipucu kullanım oranı (bağımsız karar alma göstergesi)
    samples[:, 4] = np.clip(rng.beta(a=1.2, b=7.5, size=count) * 0.45, 0.0, 0.34)

    return np.round(samples, 4)


def generate_balanced_dataset(
    samples_per_class: int = 1000,
    seed: int = 42,
) -> tuple[np.ndarray, np.ndarray]:
    """Her uzmanlık sınıfı için eşit sayıda örnek içeren dengeli veri seti oluşturur."""
    rng = np.random.default_rng(seed)
    feature_blocks: list[np.ndarray] = []
    label_blocks: list[np.ndarray] = []

    for class_id in range(4):
        block = _generate_specialist_samples(rng, dominant_idx=class_id, count=samples_per_class)
        feature_blocks.append(block)
        label_blocks.append(np.full(samples_per_class, class_id, dtype=np.int32))

    senior_block = _generate_autonomous_senior_samples(rng, count=samples_per_class)
    feature_blocks.append(senior_block)
    label_blocks.append(np.full(samples_per_class, 4, dtype=np.int32))

    features = np.vstack(feature_blocks)
    labels = np.concatenate(label_blocks)

    # Aşırı ezberlemeyi (overfitting) önlemek için %2 oranında hafif sınır gürültüsü ekle
    noise_mask = rng.random(features.shape[0]) < 0.02
    noisy_count = int(np.sum(noise_mask))
    if noisy_count > 0:
        features[noise_mask, :4] = np.clip(
            features[noise_mask, :4] + rng.normal(0.0, 9.0, size=(noisy_count, 4)),
            0.0,
            100.0,
        )

    # Veri setini deterministik biçimde karıştır
    indices = rng.permutation(features.shape[0])
    return features[indices], labels[indices]


def save_dataset_and_labels(samples_per_class: int = 1000, seed: int = 42) -> Path:
    """Sentetik veri setini CSV olarak, sınıf etiket haritasını JSON olarak kaydeder."""
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    features, labels = generate_balanced_dataset(
        samples_per_class=samples_per_class,
        seed=seed,
    )

    with DATASET_PATH.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.writer(csv_file)
        writer.writerow([*FEATURE_NAMES, "target_class"])
        for row_feat, target in zip(features, labels):
            writer.writerow(
                [
                    f"{row_feat[0]:.2f}",
                    f"{row_feat[1]:.2f}",
                    f"{row_feat[2]:.2f}",
                    f"{row_feat[3]:.2f}",
                    f"{row_feat[4]:.4f}",
                    int(target),
                ]
            )

    label_payload = {
        "feature_names": FEATURE_NAMES,
        "classes": {str(k): v for k, v in SPECIALTY_CATALOG.items()},
    }
    LABEL_MAP_PATH.write_text(
        json.dumps(label_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(
        f"[OK] Sentetik veri seti üretildi: {DATASET_PATH} "
        f"(Toplam: {len(labels)} örnek, Sınıf başına: {samples_per_class})"
    )
    print(f"[OK] Sınıf etiket haritası kaydedildi: {LABEL_MAP_PATH}")
    return DATASET_PATH


if __name__ == "__main__":
    save_dataset_and_labels()
