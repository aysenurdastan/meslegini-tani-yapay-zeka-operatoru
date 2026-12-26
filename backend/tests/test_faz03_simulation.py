"""Faz 3 — Gemini API Kriz Simülatörü ve 3 Kademeli İpucu Motoru doğrulama testleri."""

import json
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.core.limiter import limiter
from app.db.database import Base, get_db
from app.main import app
from app.models.simulation import SimulationSession
from app.models.user import UserProgress
from app.services import gemini_service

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


def _register_and_login(client: TestClient, email: str = "ogrenci@operator.edu.tr") -> str:
    client.post(
        "/api/auth/register",
        json={
            "email": email,
            "full_name": "Ayşe Operatör",
            "password": "Operator2026",
        },
    )
    login_res = client.post(
        "/api/auth/login",
        json={"email": email, "password": "Operator2026"},
    )
    return login_res.json()["access_token"]


def test_student_full_crisis_flow_with_3_hints_and_4d_scoring():
    with TestClient(app) as client:
        token = _register_and_login(client)
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Kriz başlatma (ipuçları yanıtta gizli olmalı)
        start_res = client.post(
            "/api/simulasyon/baslat",
            json={
                "mod": "ogrenci",
                "kategori": "Model İzleme",
                "zorluk": "orta",
            },
            headers=headers,
        )
        assert start_res.status_code == 201
        start_data = start_res.json()
        oturum_id = start_data["oturum_id"]
        assert start_data["kategori"] == "Model İzleme"
        assert start_data["acilan_ipucu_kademesi"] == 0
        assert "hint_1" not in start_data
        assert "ipucu_1" not in start_data

        # Kademe atlama girişimi (1 açılmadan 2 istenemez) reddedilmeli
        skip_res = client.post(
            "/api/simulasyon/ipucu",
            json={"oturum_id": oturum_id, "istenen_kademe": 2},
            headers=headers,
        )
        assert skip_res.status_code == 400

        # 2. Sırasıyla 1., 2. ve 3. ipuçlarını açma
        h1 = client.post(
            "/api/simulasyon/ipucu",
            json={"oturum_id": oturum_id},
            headers=headers,
        )
        assert h1.status_code == 200
        assert h1.json()["acilan_kademe"] == 1
        assert h1.json()["kademe_etiketi"] == "Kavramsal Yönlendirme"
        assert h1.json()["uygulanan_puan_kesintisi"] == 0.0
        assert h1.json()["kalan_ipucu_hakki"] == 2

        h2 = client.post(
            "/api/simulasyon/ipucu",
            json={"oturum_id": oturum_id},
            headers=headers,
        )
        assert h2.status_code == 200
        assert h2.json()["acilan_kademe"] == 2
        assert h2.json()["kademe_etiketi"] == "Daraltılmış Odak"
        assert h2.json()["uygulanan_puan_kesintisi"] == 0.0
        assert h2.json()["kalan_ipucu_hakki"] == 1

        h3 = client.post(
            "/api/simulasyon/ipucu",
            json={"oturum_id": oturum_id},
            headers=headers,
        )
        assert h3.status_code == 200
        assert h3.json()["acilan_kademe"] == 3
        assert h3.json()["kademe_etiketi"] == "Somut Çözüm Adımı"
        assert h3.json()["uygulanan_puan_kesintisi"] == 10.0
        assert h3.json()["toplam_puan_kesintisi"] == 10.0
        assert h3.json()["kalan_ipucu_hakki"] == 0
        assert len(h3.json()["acik_ipuclari"]) == 3

        # 4. kez ipucu isteme reddedilmeli
        h4 = client.post(
            "/api/simulasyon/ipucu",
            json={"oturum_id": oturum_id},
            headers=headers,
        )
        assert h4.status_code == 400

        # 3. Yanıt gönderip 4 boyutta puanlama ve 3. ipucu kesintisini doğrulama
        ans_res = client.post(
            "/api/simulasyon/cevapla",
            json={
                "oturum_id": oturum_id,
                "kullanici_karari": (
                    "Önce canlı trafiği kararlı önceki model sürümüne rollback yaparım, "
                    "ardından girdi veri dağılımındaki drift metriklerini ve gecikme loglarını "
                    "KVKK maskeleme kurallarına uygun biçimde inceleyip kök nedeni izole ederim."
                ),
            },
            headers=headers,
        )
        assert ans_res.status_code == 200
        ans_data = ans_res.json()

        boyutlar = ans_data["boyut_puanlari"]
        assert set(boyutlar.keys()) == {"veri", "model", "prompt", "etik_guvenlik"}
        for dim_score in boyutlar.values():
            assert 0.0 <= dim_score <= 100.0

        assert ans_data["ipucu_puan_kesintisi"] == 10.0
        assert ans_data["net_puan"] == round(ans_data["ham_ortalama_puan"] - 10.0, 2)
        assert ans_data["puan_kaydedildi"] is True
        assert ans_data["tamamlanan_kriz_sayisi"] == 1

        # Aynı oturuma tekrar yanıt gönderilememeli
        repeat_res = client.post(
            "/api/simulasyon/cevapla",
            json={
                "oturum_id": oturum_id,
                "kullanici_karari": "Aynı oturuma ikinci kez yanıt gönderme denemesi.",
            },
            headers=headers,
        )
        assert repeat_res.status_code == 400

        # Veritabanında SimulationSession ve UserProgress kayıtlarını doğrula
        db = TestingSessionLocal()
        try:
            db_session = (
                db.query(SimulationSession)
                .filter(SimulationSession.session_uuid == oturum_id)
                .first()
            )
            assert db_session is not None
            assert db_session.status == "completed"
            assert db_session.unlocked_hint_level == 3
            assert db_session.final_score == ans_data["net_puan"]

            progress = db.query(UserProgress).first()
            assert progress is not None
            assert progress.completed_crises_count == 1
            assert progress.hints_used_count == 3
            assert progress.total_score == ans_data["net_puan"]
        finally:
            db.close()


def test_gemini_sdk_interactions_client_invocation(monkeypatch):
    """GEMINI_API_KEY tanımlandığında google-genai Interactions API'nin doğru çağrıldığını doğrular."""
    captured_calls: list[dict] = []

    class FakeInteractions:
        def create(self, **kwargs):
            captured_calls.append(kwargs)
            schema_props = kwargs["response_format"]["schema"]["properties"]
            if "senaryo" in schema_props:
                payload = {
                    "baslik": "Üretim Ortamında Veri Hattı Tıkanması",
                    "senaryo": "Görüntü işleme hattına bozuk formatlı 5.000 dosya aktarıldı ve doğruluk %62'ye düştü.",
                    "gorev_sorusu": "Hattı güvenli biçimde nasıl temizler ve modeli korursunuz?",
                    "ipucu_1": "Girdi doğrulama kapılarının rolünü düşünün.",
                    "ipucu_2": "Bozuk yığını eğitim havuzundan ayırmaya odaklanın.",
                    "ipucu_3": "Hatalı yığını karantinaya alıp şema doğrulayıcıyı devreye sokun.",
                }
            else:
                payload = {
                    "boyut_puanlari": {
                        "veri": 90.0,
                        "model": 82.0,
                        "prompt": 78.0,
                        "etik_guvenlik": 86.0,
                    },
                    "genel_geri_bildirim": "Veri karantinası ve şema doğrulama yaklaşımınız oldukça başarılı.",
                    "guclu_yonler": ["Karantina adımı doğru kurgulandı."],
                    "gelistirilecek_yonler": ["İzleme alarm eşiği eklenebilir."],
                    "ornek_ideal_mudahale": "Bozuk partiyi izole edip otomatik şema kontrolü ekleyin.",
                }
            return SimpleNamespace(output_text=json.dumps(payload, ensure_ascii=False))

    class FakeGenAIClient:
        def __init__(self, api_key: str):
            self.api_key = api_key
            self.interactions = FakeInteractions()

    monkeypatch.setattr(
        settings, "GEMINI_API_KEY", "AIzaSyTestLiveGeminiKeyForSdkVerification123"
    )
    monkeypatch.setattr(gemini_service.genai, "Client", FakeGenAIClient)

    with TestClient(app) as client:
        start_res = client.post(
            "/api/simulasyon/baslat",
            json={"mod": "kesif", "kategori": "Veri Temizleme", "zorluk": "kolay"},
        )
        assert start_res.status_code == 201
        oturum_id = start_res.json()["oturum_id"]
        assert start_res.json()["baslik"] == "Üretim Ortamında Veri Hattı Tıkanması"

        ans_res = client.post(
            "/api/simulasyon/cevapla",
            json={
                "oturum_id": oturum_id,
                "kullanici_karari": "Bozuk veri yığınını karantinaya alır ve şema doğrulaması eklerim.",
            },
        )
        assert ans_res.status_code == 200
        assert ans_res.json()["ham_ortalama_puan"] == 84.0
        assert ans_res.json()["net_puan"] == 84.0
        assert ans_res.json()["puan_kaydedildi"] is False

    assert len(captured_calls) == 2
    assert captured_calls[0]["model"] == "gemini-3.8-flash"
    assert captured_calls[0]["response_format"]["mime_type"] == "application/json"
    assert captured_calls[0]["store"] is False


def test_gemini_upstream_failure_hides_internal_details(monkeypatch):
    """Harici API hatasında API anahtarının veya stack trace bilgisinin sızmadığını doğrular."""
    secret_key = "AIzaSySecretKeyShouldNeverLeakInError999999"

    class FailingClient:
        def __init__(self, api_key: str):
            raise RuntimeError(f"Upstream error with key={api_key}")

    monkeypatch.setattr(settings, "GEMINI_API_KEY", secret_key)
    monkeypatch.setattr(gemini_service.genai, "Client", FailingClient)

    with TestClient(app) as client:
        res = client.post(
            "/api/simulasyon/baslat",
            json={"mod": "kesif", "kategori": "Model İzleme"},
        )
        assert res.status_code == 502
        body_text = res.text
        assert secret_key not in body_text
        assert "Traceback" not in body_text


def test_security_idor_xss_and_rate_limiting():
    with TestClient(app) as client:
        # Öğrenci modu anonim başlatılamaz
        anon_student = client.post(
            "/api/simulasyon/baslat",
            json={"mod": "ogrenci"},
        )
        assert anon_student.status_code == 401

        token_a = _register_and_login(client, "user_a@operator.edu.tr")
        token_b = _register_and_login(client, "user_b@operator.edu.tr")

        start_a = client.post(
            "/api/simulasyon/baslat",
            json={"mod": "ogrenci", "kategori": "Prompt Denetimi"},
            headers={"Authorization": f"Bearer {token_a}"},
        )
        oturum_a = start_a.json()["oturum_id"]

        # Başka bir kullanıcının oturumuna erişim (IDOR) 403 ile engellenmeli
        idor_res = client.post(
            "/api/simulasyon/ipucu",
            json={"oturum_id": oturum_a},
            headers={"Authorization": f"Bearer {token_b}"},
        )
        assert idor_res.status_code == 403

        # XSS içeren yanıt 422 ile engellenmeli
        xss_res = client.post(
            "/api/simulasyon/cevapla",
            json={
                "oturum_id": oturum_a,
                "kullanici_karari": "<script>alert('xss')</script> müdahale planım budur",
            },
            headers={"Authorization": f"Bearer {token_a}"},
        )
        assert xss_res.status_code == 422

        # Rate limiting (6/minute) aşımında 429 dönmeli
        limiter.reset()
        statuses = []
        for _ in range(7):
            res = client.post(
                "/api/simulasyon/baslat",
                json={"mod": "kesif", "kategori": "Veri Güvenliği/Etik"},
            )
            statuses.append(res.status_code)
        assert 429 in statuses
