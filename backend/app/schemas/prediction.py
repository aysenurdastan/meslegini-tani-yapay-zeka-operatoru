"""MLP uzmanlık tahmini API giriş ve yanıtları için Pydantic v2 doğrulama şemaları."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

TahminVeriKaynagi = Literal["kullanici_gecmisi", "ozel_girdi"]


class OperatorYetkinlikGirdisi(BaseModel):
    """MLP modeline giren 5 boyutlu operatör yetkinlik ve karar vektörü."""

    model_config = ConfigDict(extra="forbid")

    veri_kalitesi: float = Field(..., ge=0.0, le=100.0, description="Veri kalitesi puanı (0-100)")
    model_izleme: float = Field(..., ge=0.0, le=100.0, description="Model izleme puanı (0-100)")
    prompt_muhendisligi: float = Field(
        ..., ge=0.0, le=100.0, description="Prompt mühendisliği puanı (0-100)"
    )
    etik_guvenlik: float = Field(
        ..., ge=0.0, le=100.0, description="Veri güvenliği ve etik puanı (0-100)"
    )
    ipucu_kullanim_orani: float = Field(
        default=0.0,
        ge=0.0,
        le=1.0,
        description="Simülasyonlardaki ortalama ipucu kullanım oranı (0.0 - 1.0)",
    )


class UzmanlikTahminIstegi(BaseModel):
    """İsteğe bağlı özel yetkinlik puanlarıyla veya mevcut profil puanlarıyla tahmin isteği."""

    model_config = ConfigDict(extra="forbid")

    veri_kalitesi: float | None = Field(default=None, ge=0.0, le=100.0)
    model_izleme: float | None = Field(default=None, ge=0.0, le=100.0)
    prompt_muhendisligi: float | None = Field(default=None, ge=0.0, le=100.0)
    etik_guvenlik: float | None = Field(default=None, ge=0.0, le=100.0)
    ipucu_kullanim_orani: float | None = Field(default=None, ge=0.0, le=1.0)

    @model_validator(mode="after")
    def validate_complete_or_empty_scores(self) -> "UzmanlikTahminIstegi":
        """Özel puan gönderilmişse 4 temel yetkinlik puanının tamamının bulunmasını zorunlu kılar."""
        core_scores = [
            self.veri_kalitesi,
            self.model_izleme,
            self.prompt_muhendisligi,
            self.etik_guvenlik,
        ]
        provided_count = sum(score is not None for score in core_scores)
        if 0 < provided_count < 4:
            raise ValueError(
                "Özel puanlarla uzmanlık tahmini için 4 temel yetkinlik puanının tamamı gönderilmelidir."
            )
        if provided_count == 0 and self.ipucu_kullanim_orani is not None:
            raise ValueError(
                "İpucu kullanım oranı yalnızca 4 temel yetkinlik puanıyla birlikte gönderilebilir."
            )
        return self

    @property
    def has_custom_scores(self) -> bool:
        """İstekte özel yetkinlik vektörü gönderilip gönderilmediğini döndürür."""
        return self.veri_kalitesi is not None


class UzmanlikSinifOlasiligi(BaseModel):
    """Tek bir uzmanlık sınıfına ait Softmax olasılık yüzdesi."""

    uzmanlik_kodu: str
    uzmanlik_rolu: str
    olasilik: float = Field(..., ge=0.0, le=1.0)
    olasilik_yuzde: float = Field(..., ge=0.0, le=100.0)


class UzmanlikTahminYaniti(BaseModel):
    """MLP modelinin döndürdüğü önerilen uzmanlık rolü ve olasılık dağılımı yanıtı."""

    onerilen_uzmanlik: str
    uzmanlik_kodu: str
    guven_skoru: float = Field(..., ge=0.0, le=1.0)
    guven_yuzdesi: float = Field(..., ge=0.0, le=100.0)
    aciklama: str
    odak_alanlari: list[str]
    olasilik_dagilimi: list[UzmanlikSinifOlasiligi]
    kullanilan_metrikler: OperatorYetkinlikGirdisi
    veri_kaynagi: TahminVeriKaynagi
    degerlendirilen_kriz_sayisi: int = Field(..., ge=0)
    profil_guncellendi: bool
