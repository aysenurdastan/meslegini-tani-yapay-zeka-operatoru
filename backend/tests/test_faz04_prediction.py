"""Faz 4 — Keras/TensorFlow MLP Uzmanlık Tahmin Modeli ve API Entegrasyonu doğrulama testleri."""

import json

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import ROOT_DIR, settings
from app.core.limiter import limiter
from app.db.database import Base, get_db
from app.main import app
from app.models.user import UserProgress

TEST_ENGINE = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE)


@pytest.fixture(autouse=True)
def isolated_db_and_limiter(monkeypatch):
    """Her test için izole bellek içi veritabanı, çevrimdışı mod ve rate limit sıfırlaması sağlar."""
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    Base.metadata.create_all(bind=TEST_ENGINE)
    limiter.reset()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    yield
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=TEST_ENGINE)


def _register_and_login(client: TestClient, email: str = "mlp_ogrenci@operator.edu.tr") -> str:
    client.post(
        "/api/auth/register",
        json={
            "email": email,
            "full_name": "Mehmet Operatör",
            "password": "Operator2026",
        },
    )
    login_res = client.post(
        "/api/auth/login",
        json={"email": email, "password": "Operator2026"},
    )
    return login_res.json()["access_token"]


def test_mlp_artifacts_and_validation_accuracy_threshold():
    """Eğitilmiş MLP artefaktlarının mevcut olduğunu ve %85+ doğrulama başarımını sağladığını doğrular."""
    artifacts_dir = ROOT_DIR / "ml" / "artifacts"
    assert (artifacts_dir / "role_mlp.keras").exists()
    assert (artifacts_dir / "scaler_params.json").exists()
    assert (artifacts_dir / "label_map.json").exists()
    assert (artifacts_dir / "training_metrics.json").exists()

    metrics = json.loads((artifacts_dir / "training_metrics.json").read_text(encoding="utf-8"))
    assert metrics["val_accuracy"] >= 0.85
    assert metrics["test_accuracy"] >= 0.85


def test_uzmanlik_requires_authentication():
    """Yetkisiz kullanıcıların uzmanlık tahmin uçlarına erişemediğini doğrular."""
    with TestClient(app) as client:
        get_res = client.get("/api/tahmin/uzmanlik")
        assert get_res.status_code == 401

        post_res = client.post("/api/tahmin/uzmanlik", json={})
        assert post_res.status_code == 401


def test_uzmanlik_from_user_simulation_history_updates_progress():
    """Tamamlanan kriz puanlarından MLP uzmanlık tahmini yapıldığını ve UserProgress'e yazıldığını doğrular."""
    with TestClient(app) as client:
        token = _register_and_login(client)
        headers = {"Authorization": f"Bearer {token}"}

        # Hiç kriz tamamlamadan geçmiş üzerinden tahmin istenirse 400 dönmeli
        empty_res = client.get("/api/tahmin/uzmanlik", headers=headers)
        assert empty_res.status_code == 400

        # Bir kriz simülasyonu başlat ve tamamla
        start_res = client.post(
            "/api/simulasyon/baslat",
            json={"mod": "ogrenci", "kategori": "Veri Temizleme", "zorluk": "orta"},
            headers=headers,
        )
        assert start_res.status_code == 201
        oturum_id = start_res.json()["oturum_id"]

        ans_res = client.post(
            "/api/simulasyon/cevapla",
            json={
                "oturum_id": oturum_id,
                "kullanici_karari": (
                    "Bozuk veri paketini karantinaya alır, etiket doğrulama ve temiz kayıt "
                    "kontrollerini çalıştırarak hatalı satırları ayıklarım."
                ),
            },
            headers=headers,
        )
        assert ans_res.status_code == 200

        # Şimdi güncel puanlarla MLP uzmanlık tahmini al
        pred_res = client.get("/api/tahmin/uzmanlik", headers=headers)
        assert pred_res.status_code == 200
        data = pred_res.json()

        assert data["veri_kaynagi"] == "kullanici_gecmisi"
        assert data["degerlendirilen_kriz_sayisi"] == 1
        assert data["profil_guncellendi"] is True
        assert len(data["olasilik_dagilimi"]) == 5

        total_prob = sum(item["olasilik"] for item in data["olasilik_dagilimi"])
        assert 0.99 <= total_prob <= 1.01
        assert data["olasilik_dagilimi"][0]["uzmanlik_rolu"] == data["onerilen_uzmanlik"]

        # Veritabanında UserProgress.recommended_specialty güncellenmiş olmalı
        db = TestingSessionLocal()
        try:
            progress = db.query(UserProgress).first()
            assert progress is not None
            assert progress.recommended_specialty == data["onerilen_uzmanlik"]
        finally:
            db.close()


@pytest.mark.parametrize(
    ("payload", "expected_code"),
    [
        (
            {
                "veri_kalitesi": 95.0,
                "model_izleme": 46.0,
                "prompt_muhendisligi": 44.0,
                "etik_guvenlik": 48.0,
                "ipucu_kullanim_orani": 0.33,
            },
            "veri_uzmani",
        ),
        (
            {
                "veri_kalitesi": 45.0,
                "model_izleme": 95.0,
                "prompt_muhendisligi": 43.0,
                "etik_guvenlik": 47.0,
                "ipucu_kullanim_orani": 0.33,
            },
            "model_izleme_operatoru",
        ),
        (
            {
                "veri_kalitesi": 45.0,
                "model_izleme": 44.0,
                "prompt_muhendisligi": 96.0,
                "etik_guvenlik": 47.0,
                "ipucu_kullanim_orani": 0.33,
            },
            "prompt_uzmani",
        ),
        (
            {
                "veri_kalitesi": 45.0,
                "model_izleme": 44.0,
                "prompt_muhendisligi": 46.0,
                "etik_guvenlik": 96.0,
                "ipucu_kullanim_orani": 0.33,
            },
            "etik_guvenlik_denetcisi",
        ),
        (
            {
                "veri_kalitesi": 90.0,
                "model_izleme": 89.0,
                "prompt_muhendisligi": 91.0,
                "etik_guvenlik": 88.0,
                "ipucu_kullanim_orani": 0.0,
            },
            "kidemli_kriz_operatoru",
        ),
    ],
)
def test_uzmanlik_custom_competency_profiles(payload: dict, expected_code: str):
    """5 farklı operatör yetkinlik profilinin MLP tarafından doğru uzmanlık sınıfına eşlendiğini doğrular."""
    with TestClient(app) as client:
        token = _register_and_login(client, email=f"{expected_code}@operator.edu.tr")
        headers = {"Authorization": f"Bearer {token}"}

        res = client.post("/api/tahmin/uzmanlik", json=payload, headers=headers)
        assert res.status_code == 200
        body = res.json()
        assert body["uzmanlik_kodu"] == expected_code
        assert body["guven_yuzdesi"] > 50.0
        assert body["veri_kaynagi"] == "ozel_girdi"
        assert body["profil_guncellendi"] is False


def test_uzmanlik_input_validation_rejects_invalid_vectors():
    """Eksik veya aralık dışı puan vektörlerinin Pydantic v2 tarafından 422 ile reddedildiğini doğrular."""
    with TestClient(app) as client:
        token = _register_and_login(client, email="val_test@operator.edu.tr")
        headers = {"Authorization": f"Bearer {token}"}

        # Eksik boyut (yalnızca 2 puan gönderilmiş)
        partial_res = client.post(
            "/api/tahmin/uzmanlik",
            json={"veri_kalitesi": 85.0, "model_izleme": 70.0},
            headers=headers,
        )
        assert partial_res.status_code == 422

        # 0-100 sınırını aşan puan
        out_of_range_res = client.post(
            "/api/tahmin/uzmanlik",
            json={
                "veri_kalitesi": 120.0,
                "model_izleme": 70.0,
                "prompt_muhendisligi": 70.0,
                "etik_guvenlik": 70.0,
            },
            headers=headers,
        )
        assert out_of_range_res.status_code == 422
