"""Kriz simülasyonu ve 3 kademeli ipucu motoru için Pydantic v2 doğrulama şemaları."""

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

SimulasyonModu = Literal["kesif", "ogrenci"]
KrizKategorisi = Literal[
    "Veri Temizleme",
    "Model İzleme",
    "Prompt Denetimi",
    "Veri Güvenliği/Etik",
]
ZorlukSeviyesi = Literal["kolay", "orta", "zor"]
IpucuKademesi = Literal[1, 2, 3]

UUID_PATTERN = r"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"

# Zararlı HTML/script enjeksiyon kalıplarını engelleyen düzenli ifade
DANGEROUS_XSS_RE = re.compile(
    r"(<\s*/?\s*(script|iframe|object|embed|svg|img|style|link|meta)\b|javascript\s*:|on[a-z]{2,20}\s*=)",
    re.IGNORECASE,
)


class SimulationStartRequest(BaseModel):
    """Yeni bir yapay zeka operasyon krizi başlatma isteği."""

    model_config = ConfigDict(extra="forbid")

    mod: SimulasyonModu = Field(
        default="ogrenci",
        description="Keşif modu (jargonsuz tanıtım) veya Öğrenci modu (teknik simülasyon)",
    )
    kategori: KrizKategorisi | None = Field(
        default=None,
        description="Belirtilmezse dengeli biçimde bir operatörlük kategorisi seçilir",
    )
    zorluk: ZorlukSeviyesi = Field(
        default="orta",
        description="Kriz senaryosunun karmaşıklık düzeyi",
    )


class SimulationHintRequest(BaseModel):
    """Aktif kriz oturumu için sıradaki ipucu kademesini açma isteği."""

    model_config = ConfigDict(extra="forbid")

    oturum_id: str = Field(..., pattern=UUID_PATTERN)
    istenen_kademe: IpucuKademesi | None = Field(
        default=None,
        description="Belirtilmezse sıradaki ipucu kademesi (1 -> 2 -> 3) açılır",
    )


class SimulationAnswerRequest(BaseModel):
    """Kullanıcının kriz müdahale kararını gönderme isteği."""

    model_config = ConfigDict(extra="forbid")

    oturum_id: str = Field(..., pattern=UUID_PATTERN)
    kullanici_karari: str = Field(
        ...,
        min_length=10,
        max_length=2500,
        description="Operatörün krize yönelik müdahale planı ve kararı",
    )

    @field_validator("kullanici_karari")
    @classmethod
    def validate_safe_decision_text(cls, value: str) -> str:
        """Kontrol karakterlerini ve XSS/script enjeksiyon girişimlerini reddeder."""
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise ValueError("Müdahale kararı boşluklar hariç en az 10 karakter olmalıdır.")
        if "\x00" in cleaned:
            raise ValueError("Metin geçersiz kontrol karakteri içeremez.")
        if DANGEROUS_XSS_RE.search(cleaned):
            raise ValueError("Güvenlik nedeniyle HTML/script etiketlerine izin verilmiyor.")
        return cleaned


class GeneratedCrisisPayload(BaseModel):
    """Gemini tarafından üretilen yapılandırılmış kriz ve 3 kademeli ipucu çıktısı."""

    baslik: str = Field(..., min_length=5, max_length=200)
    senaryo: str = Field(..., min_length=30, max_length=3000)
    gorev_sorusu: str = Field(..., min_length=15, max_length=1000)
    ipucu_1: str = Field(..., min_length=10, max_length=800)
    ipucu_2: str = Field(..., min_length=10, max_length=800)
    ipucu_3: str = Field(..., min_length=10, max_length=800)


class YetkinlikPuanlari(BaseModel):
    """4 temel Yapay Zeka Operatörü yetkinlik boyutundaki puanlar (0-100)."""

    veri: float = Field(..., ge=0.0, le=100.0)
    model: float = Field(..., ge=0.0, le=100.0)
    prompt: float = Field(..., ge=0.0, le=100.0)
    etik_guvenlik: float = Field(..., ge=0.0, le=100.0)


class GeneratedEvaluationPayload(BaseModel):
    """Gemini tarafından üretilen 4 boyutlu kriz yanıtı değerlendirme çıktısı."""

    boyut_puanlari: YetkinlikPuanlari
    genel_geri_bildirim: str = Field(..., min_length=15, max_length=2000)
    guclu_yonler: list[str] = Field(default_factory=list, max_length=5)
    gelistirilecek_yonler: list[str] = Field(default_factory=list, max_length=5)
    ornek_ideal_mudahale: str = Field(..., min_length=15, max_length=1500)


class SimulationStartResponse(BaseModel):
    """Kriz oturumu başlatıldığında istemciye dönen güvenli yanıt (ipuçları gizlidir)."""

    oturum_id: str
    mod: SimulasyonModu
    kategori: KrizKategorisi
    zorluk: ZorlukSeviyesi
    baslik: str
    senaryo: str
    gorev_sorusu: str
    acilan_ipucu_kademesi: int
    toplam_ipucu_hakki: int = 3
    durum: Literal["active", "completed"]


class AcilanIpucuDetay(BaseModel):
    """Açılmış tekil bir ipucu kademesinin detayı."""

    kademe: IpucuKademesi
    kademe_etiketi: str
    ipucu_metni: str
    puan_kesintisi: float


class SimulationHintResponse(BaseModel):
    """İpucu açıldığında dönen kademe bilgisi ve puan kesintisi özeti."""

    oturum_id: str
    acilan_kademe: IpucuKademesi
    kademe_etiketi: str
    ipucu_metni: str
    uygulanan_puan_kesintisi: float
    toplam_puan_kesintisi: float
    kalan_ipucu_hakki: int
    acik_ipuclari: list[AcilanIpucuDetay]


class SimulationAnswerResponse(BaseModel):
    """Kriz yanıtı değerlendirildiğinde dönen 4 boyutlu puan ve geri bildirim özeti."""

    oturum_id: str
    mod: SimulasyonModu
    kategori: KrizKategorisi
    boyut_puanlari: YetkinlikPuanlari
    ham_ortalama_puan: float
    ipucu_puan_kesintisi: float
    net_puan: float
    kullanilan_ipucu_kademesi: int
    genel_geri_bildirim: str
    guclu_yonler: list[str]
    gelistirilecek_yonler: list[str]
    ornek_ideal_mudahale: str
    puan_kaydedildi: bool
    guncel_toplam_puan: float | None = None
    tamamlanan_kriz_sayisi: int | None = None
