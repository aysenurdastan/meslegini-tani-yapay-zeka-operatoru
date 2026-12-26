"""Faz 2 — Keşif İçeriği, Mini Görevler ve Hap Ders Notları API doğrulama testleri."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.limiter import limiter
from app.db.database import Base, get_db
from app.main import app
from app.models.user import UserProgress
from app.services.content_service import clear_content_cache, load_content_dataset

TEST_ENGINE = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE)


@pytest.fixture(autouse=True)
def isolated_db_and_cache():
    """Her test için izole bellek içi veritabanı, önbellek ve rate limit sıfırlaması."""
    Base.metadata.create_all(bind=TEST_ENGINE)
    limiter.reset()
    clear_content_cache()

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


def test_icerik_json_schema_and_lru_cache():
    first_load = load_content_dataset()
    second_load = load_content_dataset()

    # Önbellekli okuma aynı bellek nesnesini döndürmeli
    assert first_load is second_load
    assert len(first_load.kesif_kartlari) == 4
    assert len(first_load.mini_gorevler) == 4
    assert len(first_load.hap_notlar) == 4

    beklenen_kategoriler = {
        "Veri Temizleme",
        "Model İzleme",
        "Prompt Denetimi",
        "Veri Güvenliği/Etik",
    }
    assert {k.kategori for k in first_load.kesif_kartlari} == beklenen_kategoriler
    assert {n.kategori for n in first_load.hap_notlar} == beklenen_kategoriler


def test_kesif_kartlari_and_hap_notlar_endpoints():
    with TestClient(app) as client:
        kartlar_res = client.get("/api/icerik/kesif-kartlari")
        assert kartlar_res.status_code == 200
        kartlar = kartlar_res.json()
        assert len(kartlar) == 4

        filtre_res = client.get(
            "/api/icerik/kesif-kartlari", params={"kategori": "Model İzleme"}
        )
        assert filtre_res.status_code == 200
        assert len(filtre_res.json()) == 1
        assert filtre_res.json()[0]["id"] == "model-izleme"

        notlar_res = client.get("/api/icerik/hap-notlar")
        assert notlar_res.status_code == 200
        notlar = notlar_res.json()
        assert len(notlar) == 4
        for hap_not in notlar:
            assert hap_not["temel_kavram"]
            assert hap_not["gercek_hayat_ornegi"]
            assert hap_not["kritik_operator_kurali"]


def test_mini_gorevler_hides_answers_and_supports_anonymous_completion():
    with TestClient(app) as client:
        gorevler_res = client.get("/api/icerik/mini-gorevler")
        assert gorevler_res.status_code == 200
        gorevler = gorevler_res.json()
        assert len(gorevler) == 4

        # Yanıt öncesi doğru cevap veya puan alanı sızmamalı
        ilk_secenek = gorevler[0]["secenekler"][0]
        assert "dogru_mu" not in ilk_secenek
        assert "puan" not in ilk_secenek
        assert "geri_bildirim" not in ilk_secenek

        # Keşif Modu (anonim) görev tamamlama
        tamamla_res = client.post(
            "/api/icerik/mini-gorevler/gorev-veri-temizleme/tamamla",
            json={"secenek_id": "b"},
        )
        assert tamamla_res.status_code == 200
        sonuc = tamamla_res.json()
        assert sonuc["dogru_mu"] is True
        assert sonuc["kazanilan_puan"] == 100
        assert sonuc["puan_kaydedildi"] is False
        assert sonuc["guncel_toplam_puan"] is None


def test_authenticated_student_score_and_note_progress_saved():
    with TestClient(app) as client:
        client.post(
            "/api/auth/register",
            json={
                "email": "aday@operator.edu.tr",
                "full_name": "Deniz Demir",
                "password": "Operator2026",
            },
        )
        login_res = client.post(
            "/api/auth/login",
            json={"email": "aday@operator.edu.tr", "password": "Operator2026"},
        )
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Mini görev tamamlama puan kaydı
        gorev_res = client.post(
            "/api/icerik/mini-gorevler/tamamla",
            json={"gorev_id": "gorev-prompt-denetimi", "secenek_id": "B"},
            headers=headers,
        )
        assert gorev_res.status_code == 200
        gorev_data = gorev_res.json()
        assert gorev_data["dogru_mu"] is True
        assert gorev_data["puan_kaydedildi"] is True
        assert gorev_data["guncel_toplam_puan"] == 100.0

        # 2. Hap ders notu tamamlama ilerleme kaydı
        not_res = client.post(
            "/api/icerik/hap-notlar/not-veri-kalitesi/tamamla",
            headers=headers,
        )
        assert not_res.status_code == 200
        not_data = not_res.json()
        assert not_data["tamamlanan_not_sayisi"] == 1
        assert not_data["guncel_toplam_puan"] == 125.0

        # ORM üzerinden veritabanı kaydını doğrula
        db = TestingSessionLocal()
        try:
            progress = db.query(UserProgress).first()
            assert progress is not None
            assert progress.total_score == 125.0
            assert progress.completed_notes_count == 1
        finally:
            db.close()


def test_invalid_inputs_and_forged_token_rejected():
    with TestClient(app) as client:
        xss_res = client.post(
            "/api/icerik/mini-gorevler/gorev-model-izleme/tamamla",
            json={"secenek_id": "<script>"},
        )
        assert xss_res.status_code == 422

        bad_token_res = client.post(
            "/api/icerik/mini-gorevler/gorev-model-izleme/tamamla",
            json={"secenek_id": "A"},
            headers={"Authorization": "Bearer sahte.jwt.token"},
        )
        assert bad_token_res.status_code == 401
