"""Yaratıcı AI Proje Atölyesi için sıkı doğrulamalı Pydantic v2 şemaları."""

import re
from pydantic import BaseModel, ConfigDict, Field, field_validator

XSS_OR_CONTROL_PATTERN = re.compile(r"[<>]|[\x00-\x1f\x7f]")


class FunProjectGenerateRequest(BaseModel):
    """Her yaşa uygun, yaratıcı ve faydalı AI projesi tasarım isteği."""

    model_config = ConfigDict(extra="forbid")

    konu: str = Field(..., min_length=3, max_length=160, description="Projenin konusu veya amacı")
    yetenek: str = Field(..., min_length=2, max_length=80, description="Kullanılacak yapay zeka yeteneği")
    ton: str = Field(..., min_length=2, max_length=60, description="Asistanın iletişim tarzı")
    guvenlik_onlemi: str = Field(
        ..., min_length=3, max_length=100, description="Operatör güvenlik ve etik önlemi"
    )

    @field_validator("konu", "yetenek", "ton", "guvenlik_onlemi")
    @classmethod
    def sanitize_text_fields(cls, value: str) -> str:
        """XSS etiketlerini ve kontrol karakterlerini reddeder."""
        cleaned = re.sub(r"\s+", " ", value.strip())
        if XSS_OR_CONTROL_PATTERN.search(cleaned) or "javascript:" in cleaned.lower():
            raise ValueError("Metin alanında HTML etiketi veya geçersiz karakter kullanılamaz.")
        return cleaned


class FunProjectMetrics(BaseModel):
    """Proje tasarım kartı etki ve güven göstergeleri."""

    toplumsal_fayda: int = Field(..., ge=60, le=100)
    kullanim_keyfi: int = Field(..., ge=60, le=100)
    guvenilirlik_skoru: int = Field(..., ge=70, le=100)


class FunProjectGenerateResponse(BaseModel):
    """Üretilen yaratıcı ve öğretici AI Operatör proje tasarım kartı."""

    proje_adi: str
    slogan: str
    nasil_calisir: str
    olasi_risk_senaryosu: str
    operator_dokunusu: str
    ornek_deneyim: str
    operator_ipucu: str
    metrikler: FunProjectMetrics
    kaynak: str
