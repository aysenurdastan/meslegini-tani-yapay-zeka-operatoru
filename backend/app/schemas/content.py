"""İçerik (Keşif Kartları, Mini Görevler ve Hap Ders Notları) Pydantic v2 şemaları."""

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

KategoriTuru = Literal[
    "Veri Temizleme",
    "Model İzleme",
    "Prompt Denetimi",
    "Veri Güvenliği/Etik",
]

SLUG_PATTERN = re.compile(r"^[a-z0-9-]{3,60}$")
OPTION_ID_PATTERN = re.compile(r"^[A-Z0-9]{1,5}$")


class KesifKartiSchema(BaseModel):
    """Keşif Modu'nda mesleği jargonsuz tanıtan somut iş kartı şeması."""

    model_config = ConfigDict(extra="forbid")

    id: str = Field(..., min_length=3, max_length=60)
    kategori: KategoriTuru
    baslik: str = Field(..., min_length=5, max_length=120)
    kisa_ozet: str = Field(..., min_length=15, max_length=350)
    ne_yapar: str = Field(..., min_length=15, max_length=500)
    gunluk_senaryo: str = Field(..., min_length=20, max_length=800)
    kullanilan_araclar: list[str] = Field(..., min_length=1, max_length=8)
    kazanilan_beceriler: list[str] = Field(..., min_length=1, max_length=8)
    mini_gorev_id: str = Field(..., min_length=3, max_length=60)

    @field_validator("id", "mini_gorev_id")
    @classmethod
    def validate_slug_fields(cls, value: str) -> str:
        cleaned = value.strip()
        if not SLUG_PATTERN.match(cleaned):
            raise ValueError("Kimlik alanı yalnızca küçük harf, rakam ve tire içerebilir.")
        return cleaned


class MiniGorevSecenekPublicSchema(BaseModel):
    """İstemciye yanıt öncesi gösterilen güvenli seçenek şeması (doğru cevap gizlenir)."""

    model_config = ConfigDict(extra="ignore")

    id: str = Field(..., min_length=1, max_length=5)
    metin: str = Field(..., min_length=5, max_length=400)


class MiniGorevSecenekTamSchema(MiniGorevSecenekPublicSchema):
    """JSON veri setindeki puan ve geri bildirim içeren tam seçenek şeması."""

    model_config = ConfigDict(extra="forbid")

    puan: int = Field(..., ge=0, le=100)
    dogru_mu: bool
    geri_bildirim: str = Field(..., min_length=10, max_length=500)
    operator_ipucu: str = Field(..., min_length=10, max_length=400)

    @field_validator("id")
    @classmethod
    def validate_option_id(cls, value: str) -> str:
        cleaned = value.strip().upper()
        if not OPTION_ID_PATTERN.match(cleaned):
            raise ValueError("Seçenek kimliği yalnızca büyük harf veya rakam olmalıdır.")
        return cleaned


class MiniGorevPublicSchema(BaseModel):
    """İstemciye sunulan sıfır kodlu 'Dene ve Gör' mini görev şeması."""

    model_config = ConfigDict(extra="ignore")

    id: str = Field(..., min_length=3, max_length=60)
    kart_id: str = Field(..., min_length=3, max_length=60)
    baslik: str = Field(..., min_length=5, max_length=140)
    tahmini_sure_dk: int = Field(..., ge=1, le=15)
    zorluk: str = Field(..., min_length=3, max_length=30)
    senaryo: str = Field(..., min_length=20, max_length=1000)
    veri_ornegi: list[str] = Field(..., min_length=1, max_length=10)
    soru: str = Field(..., min_length=10, max_length=350)
    secenekler: list[MiniGorevSecenekPublicSchema] = Field(..., min_length=2, max_length=6)


class MiniGorevTamSchema(MiniGorevPublicSchema):
    """Veri kaynağındaki mini görevin doğrulama ve değerlendirme şeması."""

    model_config = ConfigDict(extra="forbid")

    secenekler: list[MiniGorevSecenekTamSchema] = Field(..., min_length=2, max_length=6)

    @field_validator("id", "kart_id")
    @classmethod
    def validate_task_slugs(cls, value: str) -> str:
        cleaned = value.strip()
        if not SLUG_PATTERN.match(cleaned):
            raise ValueError("Görev kimliği geçersiz formatta.")
        return cleaned

    @model_validator(mode="after")
    def validate_options_integrity(self) -> "MiniGorevTamSchema":
        """Her mini görevde benzersiz seçenek ID'leri ve tam 1 doğru yanıt olmasını doğrular."""
        option_ids = [opt.id for opt in self.secenekler]
        if len(set(option_ids)) != len(option_ids):
            raise ValueError(f"{self.id} görevinde tekrar eden seçenek kimliği var.")
        correct_count = sum(1 for opt in self.secenekler if opt.dogru_mu)
        if correct_count != 1:
            raise ValueError(f"{self.id} görevinde tam olarak 1 doğru seçenek bulunmalıdır.")
        return self


class HapNotSchema(BaseModel):
    """Öğrenci Modu için müfredat uyumlu özet Hap Ders Notu şeması."""

    model_config = ConfigDict(extra="forbid")

    id: str = Field(..., min_length=3, max_length=60)
    ders_kodu: str = Field(..., min_length=3, max_length=20)
    kategori: KategoriTuru
    baslik: str = Field(..., min_length=5, max_length=140)
    okuma_suresi_dk: int = Field(..., ge=1, le=20)
    temel_kavram: str = Field(..., min_length=20, max_length=800)
    gercek_hayat_ornegi: str = Field(..., min_length=20, max_length=800)
    kritik_operator_kurali: str = Field(..., min_length=15, max_length=500)
    kontrol_listesi: list[str] = Field(..., min_length=2, max_length=8)

    @field_validator("id")
    @classmethod
    def validate_note_slug(cls, value: str) -> str:
        cleaned = value.strip()
        if not SLUG_PATTERN.match(cleaned):
            raise ValueError("Hap not kimliği geçersiz formatta.")
        return cleaned


class IcerikVeriSetiSchema(BaseModel):
    """docs/icerik.json dosyasının bütünlüğünü doğrulayan kök şema."""

    model_config = ConfigDict(extra="forbid")

    surum: str = Field(..., min_length=3, max_length=20)
    kesif_kartlari: list[KesifKartiSchema] = Field(..., min_length=4)
    mini_gorevler: list[MiniGorevTamSchema] = Field(..., min_length=4)
    hap_notlar: list[HapNotSchema] = Field(..., min_length=4)

    @model_validator(mode="after")
    def validate_cross_references(self) -> "IcerikVeriSetiSchema":
        """İş kartları ile mini görevler arasındaki çapraz referans bütünlüğünü doğrular."""
        card_ids = [card.id for card in self.kesif_kartlari]
        task_ids = [task.id for task in self.mini_gorevler]
        note_ids = [note.id for note in self.hap_notlar]

        if len(set(card_ids)) != len(card_ids):
            raise ValueError("Keşif kartı kimlikleri benzersiz olmalıdır.")
        if len(set(task_ids)) != len(task_ids):
            raise ValueError("Mini görev kimlikleri benzersiz olmalıdır.")
        if len(set(note_ids)) != len(note_ids):
            raise ValueError("Hap ders notu kimlikleri benzersiz olmalıdır.")

        task_map = {task.id: task for task in self.mini_gorevler}
        for card in self.kesif_kartlari:
            linked_task = task_map.get(card.mini_gorev_id)
            if linked_task is None:
                raise ValueError(
                    f"'{card.id}' kartının işaret ettiği '{card.mini_gorev_id}' görevi bulunamadı."
                )
            if linked_task.kart_id != card.id:
                raise ValueError(
                    f"'{linked_task.id}' görevinin kart_id alanı '{card.id}' ile eşleşmiyor."
                )
        return self


class MiniGorevSecimRequest(BaseModel):
    """Belirli bir mini görevi tamamlarken gönderilen seçenek girdisi."""

    model_config = ConfigDict(extra="forbid")

    secenek_id: str = Field(..., min_length=1, max_length=5)

    @field_validator("secenek_id")
    @classmethod
    def sanitize_secenek_id(cls, value: str) -> str:
        """XSS ve enjeksiyon riskine karşı sıkı seçenek formatı doğrulaması."""
        cleaned = value.strip().upper()
        if not OPTION_ID_PATTERN.match(cleaned):
            raise ValueError("Seçenek kimliği geçersiz karakterler içeriyor.")
        return cleaned


class MiniGorevGenelTamamlaRequest(MiniGorevSecimRequest):
    """Görev kimliği gövdede gönderilen genel mini görev tamamlama isteği."""

    gorev_id: str = Field(..., min_length=3, max_length=60)

    @field_validator("gorev_id")
    @classmethod
    def sanitize_gorev_id(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not SLUG_PATTERN.match(cleaned):
            raise ValueError("Görev kimliği yalnızca küçük harf, rakam ve tire içerebilir.")
        return cleaned


class MiniGorevTamamlaResponse(BaseModel):
    """Mini görev değerlendirme ve puan kaydı yanıt şeması."""

    gorev_id: str
    secilen_secenek_id: str
    dogru_secenek_id: str
    dogru_mu: bool
    kazanilan_puan: int
    geri_bildirim: str
    operator_ipucu: str
    puan_kaydedildi: bool
    guncel_toplam_puan: float | None = None
    mesaj: str


class HapNotTamamlaResponse(BaseModel):
    """Öğrencinin hap ders notunu okuma/tamamlama ilerleme yanıtı."""

    not_id: str
    tamamlanan_not_sayisi: int
    guncel_toplam_puan: float
    mesaj: str
