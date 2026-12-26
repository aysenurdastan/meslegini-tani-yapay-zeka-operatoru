"""Faz 1 — Veritabanı, Güvenlik Çekirdeği ve Kimlik Doğrulama doğrulama testleri."""

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import Settings
from app.core.limiter import limiter
from app.db.database import Base, get_db
from app.main import app
from app.models.user import User

# Testler için bellek içi izole SQLite veritabanı
TEST_ENGINE = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=TEST_ENGINE)


@pytest.fixture(autouse=True)
def isolated_db_and_limiter():
    """Her test öncesi tabloları ve rate limit sayacını sıfırlar."""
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


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"


def test_cors_wildcard_is_forbidden():
    with pytest.raises(ValidationError):
        Settings(
            SECRET_KEY="a" * 32,
            REFRESH_SECRET_KEY="b" * 32,
            DATABASE_URL="sqlite:///:memory:",
            ALLOWED_ORIGINS="*",
        )


def test_xss_and_weak_password_rejected():
    with TestClient(app) as client:
        xss_res = client.post(
            "/api/auth/register",
            json={
                "email": "test@ornek.com",
                "full_name": "<script>alert(1)</script>",
                "password": "GucluSifre123",
            },
        )
        assert xss_res.status_code == 422

        weak_res = client.post(
            "/api/auth/register",
            json={
                "email": "test@ornek.com",
                "full_name": "Ayşe Yılmaz",
                "password": "zayif",
            },
        )
        assert weak_res.status_code == 422


def test_full_auth_lifecycle_and_password_hashing():
    with TestClient(app) as client:
        # 1. Kayıt
        reg_res = client.post(
            "/api/auth/register",
            json={
                "email": "Ogrenci@Ornek.com",
                "full_name": "Ayşe Yılmaz",
                "password": "Operator2026",
            },
        )
        assert reg_res.status_code == 201
        reg_data = reg_res.json()
        assert reg_data["email"] == "ogrenci@ornek.com"
        assert "password" not in reg_data
        assert "hashed_password" not in reg_data

        # Veritabanında şifrenin hash'lendiğini ve UserProgress kaydının açıldığını doğrula
        db = TestingSessionLocal()
        try:
            saved_user = db.query(User).filter(User.email == "ogrenci@ornek.com").first()
            assert saved_user is not None
            assert saved_user.hashed_password != "Operator2026"
            assert saved_user.hashed_password.startswith("$2b$")
            assert saved_user.progress is not None
        finally:
            db.close()

        # 2. Giriş
        login_res = client.post(
            "/api/auth/login",
            json={"email": "ogrenci@ornek.com", "password": "Operator2026"},
        )
        assert login_res.status_code == 200
        tokens = login_res.json()
        assert "access_token" in tokens
        assert "refresh_token" in tokens

        # 3. /api/auth/me profil sorgusu
        me_res = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {tokens['access_token']}"},
        )
        assert me_res.status_code == 200
        assert me_res.json()["full_name"] == "Ayşe Yılmaz"

        # Refresh token ile /me ucuna erişilememeli
        wrong_type_res = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {tokens['refresh_token']}"},
        )
        assert wrong_type_res.status_code == 401

        # 4. Refresh token ile yenileme
        refresh_res = client.post(
            "/api/auth/refresh",
            json={"refresh_token": tokens["refresh_token"]},
        )
        assert refresh_res.status_code == 200
        assert "access_token" in refresh_res.json()


def test_rate_limiting_returns_429():
    with TestClient(app) as client:
        statuses = []
        for _ in range(6):
            res = client.post(
                "/api/auth/login",
                json={"email": "yok@ornek.com", "password": "YanlisSifre123"},
            )
            statuses.append(res.status_code)

        assert 401 in statuses
        assert statuses[-1] == 429
