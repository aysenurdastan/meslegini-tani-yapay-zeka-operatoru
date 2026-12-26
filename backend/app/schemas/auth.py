"""Kimlik doğrulama için sıkı girdi doğrulamalı Pydantic v2 şemaları."""

import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

# HTML/XSS etiketlerini ve kontrol karakterlerini engelleyen desen
XSS_OR_CONTROL_PATTERN = re.compile(r"[<>]|[\x00-\x1f\x7f]")


class RegisterRequest(BaseModel):
    """Yeni kullanıcı kaydı için sıkı doğrulamalı istek şeması."""

    model_config = ConfigDict(extra="forbid")

    email: EmailStr = Field(..., max_length=255, description="Kullanıcı e-posta adresi")
    full_name: str = Field(..., min_length=2, max_length=100, description="Ad ve soyad")
    password: str = Field(..., min_length=8, max_length=72, description="Güçlü kullanıcı şifresi")

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        """E-posta adresini küçük harfe çevirir ve zararlı karakterleri reddeder."""
        cleaned = str(value).strip().lower()
        if XSS_OR_CONTROL_PATTERN.search(cleaned):
            raise ValueError("E-posta adresinde geçersiz karakter bulunuyor.")
        return cleaned

    @field_validator("full_name")
    @classmethod
    def sanitize_full_name(cls, value: str) -> str:
        """Ad soyad alanında XSS/HTML etiketlerini ve aşırı boşlukları engeller."""
        cleaned = re.sub(r"\s+", " ", value.strip())
        if len(cleaned) < 2:
            raise ValueError("Ad soyad en az 2 karakter olmalıdır.")
        if XSS_OR_CONTROL_PATTERN.search(cleaned) or "javascript:" in cleaned.lower():
            raise ValueError("Ad soyad alanında HTML etiketi veya geçersiz karakter kullanılamaz.")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_strong_password(cls, value: str) -> str:
        """Şifre karmaşıklığını ve bcrypt 72 bayt sınırını kontrol eder."""
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Şifre en fazla 72 bayt uzunluğunda olabilir.")
        if not re.search(r"[A-ZÇĞİÖŞÜ]", value):
            raise ValueError("Şifre en az bir büyük harf içermelidir.")
        if not re.search(r"[a-zçğıöşü]", value):
            raise ValueError("Şifre en az bir küçük harf içermelidir.")
        if not re.search(r"\d", value):
            raise ValueError("Şifre en az bir rakam içermelidir.")
        return value


class LoginRequest(BaseModel):
    """Kullanıcı girişi için doğrulamalı istek şeması."""

    model_config = ConfigDict(extra="forbid")

    email: EmailStr = Field(..., max_length=255)
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_login_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class RefreshTokenRequest(BaseModel):
    """Access token yenileme isteği şeması."""

    model_config = ConfigDict(extra="forbid")

    refresh_token: str = Field(..., min_length=16, max_length=2048)

    @field_validator("refresh_token")
    @classmethod
    def strip_token(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned or XSS_OR_CONTROL_PATTERN.search(cleaned):
            raise ValueError("Geçersiz yenileme anahtarı formatı.")
        return cleaned


class TokenResponse(BaseModel):
    """Başarılı giriş veya yenileme sonrası dönen JWT yanıt şeması."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class UserProfileResponse(BaseModel):
    """Kullanıcı profil bilgilerini döndüren yanıt şeması (şifre içermez)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
