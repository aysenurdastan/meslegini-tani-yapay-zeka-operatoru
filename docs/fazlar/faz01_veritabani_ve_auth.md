# Faz 01 — Veritabanı, Güvenlik Çekirdeği ve Kimlik Doğrulama

## Amaç
FastAPI uygulama çekirdeğini, SQLite/PostgreSQL uyumlu SQLAlchemy ORM modellerini, `passlib` şifre hashleme yapısını, kısa ömürlü JWT (Access + Refresh Token) kimlik doğrulamasını, sıkı CORS ve `slowapi` Rate Limiting korumalarını kurmak.

## Oluşturulacak/Düzenlenecek Dosyalar
- `backend/requirements.txt`
- `backend/app/__init__.py`
- `backend/app/core/config.py`
- `backend/app/core/security.py`
- `backend/app/core/limiter.py`
- `backend/app/db/database.py`
- `backend/app/models/user.py`
- `backend/app/schemas/auth.py`
- `backend/app/routers/auth.py`
- `backend/app/main.py`

## Adım Adım Görevler
- [x] `requirements.txt` içine FastAPI, Uvicorn, SQLAlchemy, Pydantic v2, `pydantic-settings`, `passlib[bcrypt]`, `python-jose[cryptography]`, `slowapi` paketlerini ekle.
- [x] `.env` değişkenlerini doğrulayan `config.py` ve kısıtlı CORS ayarlarını oluştur (`*` yasak).
- [x] SQLAlchemy `database.py` bağlantısını (SQLite & PostgreSQL uyumlu) ve `User` / `UserProgress` temel ORM modellerini oluştur.
- [x] `security.py` içinde şifre hashleme (`bcrypt`/`argon2`) ve Access + Refresh JWT üretme/doğrulama fonksiyonlarını yaz.
- [x] Pydantic v2 ile sıkı girdi doğrulamalı (e-posta, güçlü şifre, XSS temizliği) `RegisterRequest`, `LoginRequest`, `TokenResponse`, `UserProfileResponse` şemalarını oluştur.
- [x] `slowapi` Rate Limiting korumalı `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh` ve JWT korumalı `/api/auth/me` uçlarını yaz.

## Doğrulama/Test Kriteri
- Uvicorn sunucusu hatasız ayağa kalkmalı (`/api/health` -> `200 OK`).
- Kayıt, giriş, refresh token yenileme ve `/api/auth/me` profil sorgusu çalışmalı; ardışık aşırı istekte `429 Too Many Requests` dönmeli.
