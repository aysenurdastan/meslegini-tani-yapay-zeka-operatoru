"""Yaratıcı AI Proje Atölyesi: Her yaşa uygun, tatlı ve öğretici AI proje tasarım servisi."""

import hashlib
import random
from typing import Any

from app.schemas.fun import (
    FunProjectGenerateRequest,
    FunProjectGenerateResponse,
    FunProjectMetrics,
)
from app.services.gemini_service import (
    _call_gemini_structured_json,
    has_configured_gemini_key,
)

CREATIVE_PROJECT_SYSTEM_PROMPT = (
    "Sen samimi, ilham verici ve modern bir Yapay Zeka Operatörü mentorusun. "
    "Kullanıcının seçtiği proje fikrini, yapay zeka yeteneğini, asistan tarzını ve güvenlik önlemini "
    "birleştirerek her yaşa hitap eden, tatlı, anlaşılır ve gerçekçi bir Türkçe AI proje kartı üret. "
    "Saçma veya kaba şakalardan kaçın; sıcak, yaratıcı ve öğretici bir dil kullan. "
    "Yanıtı yalnızca istenen JSON şemasında döndür."
)

CREATIVE_PROJECT_SCHEMA: dict[str, Any] = {
    "type": "object",
    "properties": {
        "proje_adi": {"type": "string"},
        "slogan": {"type": "string"},
        "nasil_calisir": {"type": "string"},
        "olasi_risk_senaryosu": {"type": "string"},
        "operator_dokunusu": {"type": "string"},
        "ornek_deneyim": {"type": "string"},
        "operator_ipucu": {"type": "string"},
    },
    "required": [
        "proje_adi",
        "slogan",
        "nasil_calisir",
        "olasi_risk_senaryosu",
        "operator_dokunusu",
        "ornek_deneyim",
        "operator_ipucu",
    ],
}

NAME_PREFIXES = ("Pera", "Nova", "Lumi", "Mavi", "Atlas", "Mira", "Rota", "Yankı")
NAME_SUFFIXES = ("AI", "Asistan", "Stüdyo", "Rehber", "Pusula", "Atölye")

RISK_TEMPLATES = (
    "Ortam ışığı azaldığında veya kullanıcı eksik bilgi girdiğinde modelin '{konu}' konusunda emin olmadan tahminde bulunma ihtimali.",
    "Farklı yaş gruplarından gelen sorularda modelin fazla teknik terim kullanarak '{konu}' deneyimini zorlaştırması.",
    "Zamanla değişen mevsim veya kullanıcı alışkanlıkları nedeniyle '{konu}' önerilerinin güncelliğini yitirmesi (veri kayması).",
)

OPERATOR_TOUCH_TEMPLATES = (
    "Yapay Zeka Operatörü '{onlem}' katmanını devreye alır; güven skoru düşük çıktılarda modelin uydurmak yerine nazikçe ek bilgi istemesini sağlar.",
    "Operatör sistem yönergesini '{ton}' üslubuna göre kalibre eder ve '{onlem}' ile kişisel verilerin güvenle korunmasını denetler.",
    "Düzenli kalite örneklemeleriyle modelin çıktıları izlenir, '{onlem}' kuralları sayesinde hatalı yönlendirmeler kullanıcıya ulaşmadan düzeltilir.",
)

EXPERIENCE_TEMPLATES = (
    "Kullanıcı uygulamayı açar -> {yetenek} modülü veriyi saniyeler içinde inceler -> '{ton}' bir dille anlaşılır, güvenli ve sıcak bir öneri kartı sunar.",
    "Girdi alındıktan sonra {yetenek} devreye girer; '{onlem}' kontrolünden geçen yanıt, kullanıcıya adım adım uygulanabilir pratik bir rehber olarak iletilir.",
)

TIPS = (
    "Operatör Notu: İyi bir yapay zeka projesi sadece güçlü bir modelle değil, doğru güvenlik sınırları ve insan odaklı geri bildirimle başarılı olur.",
    "Operatör Notu: Modelin 'Bilmiyorum, emin olmak için şu detayı paylaşır mısın?' diyebilmesi, yanlış bilgi vermesinden çok daha değerlidir.",
    "Operatör Notu: Kullanıcıdan alınan verileri minimumda tutmak ve şeffaf olmak, her yaşta kullanıcının sisteme güvenmesini sağlar.",
)


def _compute_metrics(konu: str, onlem: str) -> FunProjectMetrics:
    digest = hashlib.sha256(f"{konu}:{onlem}".encode("utf-8")).digest()
    return FunProjectMetrics(
        toplumsal_fayda=82 + (digest[0] % 17),
        kullanim_keyfi=84 + (digest[1] % 15),
        guvenilirlik_skoru=88 + (digest[2] % 11),
    )


def _synthesize_local_project(
    payload: FunProjectGenerateRequest,
) -> FunProjectGenerateResponse:
    rng = random.SystemRandom()
    proje_adi = f"{rng.choice(NAME_PREFIXES)} {rng.choice(NAME_SUFFIXES)}"
    slogan = f"{payload.konu} için {payload.ton.lower()} yaklaşımla tasarlanmış akıllı yol arkadaşı."
    nasil_calisir = (
        f"Bu proje, '{payload.konu}' ihtiyacını karşılamak üzere {payload.yetenek} teknolojisini "
        f"kullanır. Üretilen her öneri kullanıcıya sunulmadan önce '{payload.guvenlik_onlemi}' "
        f"süzgecinden geçirilerek hem anlaşılır hem de güvenli hale getirilir."
    )
    risk = rng.choice(RISK_TEMPLATES).format(konu=payload.konu)
    dokunus = rng.choice(OPERATOR_TOUCH_TEMPLATES).format(
        onlem=payload.guvenlik_onlemi,
        ton=payload.ton,
    )
    deneyim = rng.choice(EXPERIENCE_TEMPLATES).format(
        yetenek=payload.yetenek,
        ton=payload.ton,
        onlem=payload.guvenlik_onlemi,
    )
    ipucu = rng.choice(TIPS)

    return FunProjectGenerateResponse(
        proje_adi=proje_adi,
        slogan=slogan,
        nasil_calisir=nasil_calisir,
        olasi_risk_senaryosu=risk,
        operator_dokunusu=dokunus,
        ornek_deneyim=deneyim,
        operator_ipucu=ipucu,
        metrikler=_compute_metrics(payload.konu, payload.guvenlik_onlemi),
        kaynak="yerel-tasarim-studyo",
    )


def generate_fun_project(
    payload: FunProjectGenerateRequest,
) -> FunProjectGenerateResponse:
    """Gemini 3.8 Flash veya yerel tasarım motoruyla ilham verici AI proje kartı üretir."""
    if has_configured_gemini_key():
        user_prompt = (
            f"Proje Fikri: {payload.konu}\n"
            f"Yapay Zeka Yeteneği: {payload.yetenek}\n"
            f"İletişim Tarzı: {payload.ton}\n"
            f"Operatör Güvencesi: {payload.guvenlik_onlemi}\n"
            "Her yaşa uygun, samimi, akıllı ve ilham verici bir AI proje tasarım kartı üret."
        )
        try:
            data = _call_gemini_structured_json(
                system_instruction=CREATIVE_PROJECT_SYSTEM_PROMPT,
                user_prompt=user_prompt,
                json_schema=CREATIVE_PROJECT_SCHEMA,
                max_output_tokens=750,
            )
            return FunProjectGenerateResponse(
                proje_adi=str(data["proje_adi"]),
                slogan=str(data["slogan"]),
                nasil_calisir=str(data["nasil_calisir"]),
                olasi_risk_senaryosu=str(data["olasi_risk_senaryosu"]),
                operator_dokunusu=str(data["operator_dokunusu"]),
                ornek_deneyim=str(data["ornek_deneyim"]),
                operator_ipucu=str(data["operator_ipucu"]),
                metrikler=_compute_metrics(payload.konu, payload.guvenlik_onlemi),
                kaynak="gemini-3.8-flash",
            )
        except Exception:
            return _synthesize_local_project(payload)

    return _synthesize_local_project(payload)
