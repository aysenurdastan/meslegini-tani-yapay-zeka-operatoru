"""docs/icerik.json okuma, bellek içi önbellekleme ve görev değerlendirme servisi."""

import json
from functools import lru_cache
from pathlib import Path

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import ROOT_DIR
from app.models.user import User, UserProgress
from app.schemas.content import (
    HapNotSchema,
    HapNotTamamlaResponse,
    IcerikVeriSetiSchema,
    KesifKartiSchema,
    MiniGorevPublicSchema,
    MiniGorevTamamlaResponse,
    MiniGorevTamSchema,
)

ICERIK_DOSYA_YOLU: Path = ROOT_DIR / "docs" / "icerik.json"
HAP_NOT_TAMAMLAMA_PUANI: float = 25.0


@lru_cache(maxsize=1)
def load_content_dataset(file_path: Path = ICERIK_DOSYA_YOLU) -> IcerikVeriSetiSchema:
    """icerik.json dosyasını tek sefer okuyup Pydantic v2 ile doğrulayarak önbelleğe alır."""
    if not file_path.exists():
        raise RuntimeError("İçerik veri dosyası (docs/icerik.json) bulunamadı.")

    raw_text = file_path.read_text(encoding="utf-8")
    raw_data = json.loads(raw_text)
    return IcerikVeriSetiSchema.model_validate(raw_data)


def clear_content_cache() -> None:
    """Test veya içerik yenileme senaryoları için bellek önbelleğini temizler."""
    load_content_dataset.cache_clear()


def get_kesif_kartlari(kategori: str | None = None) -> list[KesifKartiSchema]:
    """Tüm keşif iş kartlarını (isteğe bağlı kategori filtresiyle) döndürür."""
    dataset = load_content_dataset()
    if kategori is None:
        return dataset.kesif_kartlari
    return [kart for kart in dataset.kesif_kartlari if kart.kategori == kategori]


def get_kesif_karti_by_id(kart_id: str) -> KesifKartiSchema:
    """Belirtilen kimliğe sahip keşif iş kartını döndürür; yoksa 404 üretir."""
    dataset = load_content_dataset()
    for kart in dataset.kesif_kartlari:
        if kart.id == kart_id:
            return kart
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Aranan keşif iş kartı bulunamadı.",
    )


def _to_public_mini_gorev(gorev: MiniGorevTamSchema) -> MiniGorevPublicSchema:
    """Tam mini görev nesnesini cevap anahtarı gizlenmiş genel şemaya dönüştürür."""
    return MiniGorevPublicSchema.model_validate(gorev.model_dump())


def get_mini_gorevler_public(kart_id: str | None = None) -> list[MiniGorevPublicSchema]:
    """Mini görevleri doğru cevapları gizlenmiş şekilde listeler."""
    dataset = load_content_dataset()
    tasks = dataset.mini_gorevler
    if kart_id is not None:
        tasks = [gorev for gorev in tasks if gorev.kart_id == kart_id]
    return [_to_public_mini_gorev(gorev) for gorev in tasks]


def get_mini_gorev_public_by_id(gorev_id: str) -> MiniGorevPublicSchema:
    """Tekil mini görevi cevap anahtarı gizlenmiş biçimde döndürür."""
    gorev = _get_mini_gorev_internal(gorev_id)
    return _to_public_mini_gorev(gorev)


def _get_mini_gorev_internal(gorev_id: str) -> MiniGorevTamSchema:
    """Değerlendirme için tam mini görev kaydını önbellekten bulur."""
    dataset = load_content_dataset()
    for gorev in dataset.mini_gorevler:
        if gorev.id == gorev_id:
            return gorev
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Belirtilen mini görev bulunamadı.",
    )


def get_hap_notlar(kategori: str | None = None) -> list[HapNotSchema]:
    """Müfredat uyumlu hap ders notlarını listeler."""
    dataset = load_content_dataset()
    if kategori is None:
        return dataset.hap_notlar
    return [not_kaydi for not_kaydi in dataset.hap_notlar if not_kaydi.kategori == kategori]


def get_hap_not_by_id(not_id: str) -> HapNotSchema:
    """Tekil hap ders notunu kimliğine göre döndürür; yoksa 404 üretir."""
    dataset = load_content_dataset()
    for not_kaydi in dataset.hap_notlar:
        if not_kaydi.id == not_id:
            return not_kaydi
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Aranan hap ders notu bulunamadı.",
    )


def _get_or_create_progress(db: Session, user: User) -> UserProgress:
    """Kullanıcının ilerleme kaydını ORM üzerinden getirir; yoksa güvenli şekilde oluşturur."""
    progress = db.query(UserProgress).filter(UserProgress.user_id == user.id).first()
    if progress is None:
        progress = UserProgress(user_id=user.id)
        db.add(progress)
        db.flush()
    return progress


def evaluate_and_record_mini_gorev(
    gorev_id: str,
    secenek_id: str,
    db: Session,
    current_user: User | None = None,
) -> MiniGorevTamamlaResponse:
    """Mini görev yanıtını değerlendirir; oturum açılmışsa kazanılan puanı ORM ile kaydeder."""
    gorev = _get_mini_gorev_internal(gorev_id)

    secilen = next((opt for opt in gorev.secenekler if opt.id == secenek_id), None)
    if secilen is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Bu mini görevde seçilen seçenek bulunmuyor.",
        )

    dogru_secenek = next(opt for opt in gorev.secenekler if opt.dogru_mu)

    # Giriş yapmış öğrenci/kullanıcı için puanı SQLAlchemy ORM ile UserProgress'e işle
    if current_user is not None:
        progress = _get_or_create_progress(db, current_user)
        if secilen.puan > 0:
            progress.total_score = round(progress.total_score + float(secilen.puan), 2)
            db.commit()
            db.refresh(progress)
        return MiniGorevTamamlaResponse(
            gorev_id=gorev.id,
            secilen_secenek_id=secilen.id,
            dogru_secenek_id=dogru_secenek.id,
            dogru_mu=secilen.dogru_mu,
            kazanilan_puan=secilen.puan,
            geri_bildirim=secilen.geri_bildirim,
            operator_ipucu=secilen.operator_ipucu,
            puan_kaydedildi=True,
            guncel_toplam_puan=progress.total_score,
            mesaj="Görev değerlendirildi ve puanınız operatör profilinize işlendi.",
        )

    # Keşif Modu (kayıtsız ziyaretçi) için anında geri bildirim döndür
    return MiniGorevTamamlaResponse(
        gorev_id=gorev.id,
        secilen_secenek_id=secilen.id,
        dogru_secenek_id=dogru_secenek.id,
        dogru_mu=secilen.dogru_mu,
        kazanilan_puan=secilen.puan,
        geri_bildirim=secilen.geri_bildirim,
        operator_ipucu=secilen.operator_ipucu,
        puan_kaydedildi=False,
        guncel_toplam_puan=None,
        mesaj="Keşif modunda tamamladınız. Puan biriktirmek için öğrenci girişi yapabilirsiniz.",
    )


def complete_hap_not(
    not_id: str,
    db: Session,
    current_user: User,
) -> HapNotTamamlaResponse:
    """Öğrencinin hap ders notu okuma ilerlemesini toplam ders sınırını aşmadan ORM ile günceller."""
    _ = get_hap_not_by_id(not_id)
    toplam_not_sayisi = len(load_content_dataset().hap_notlar)

    progress = _get_or_create_progress(db, current_user)
    if progress.completed_notes_count < toplam_not_sayisi:
        progress.completed_notes_count += 1
        progress.total_score = round(progress.total_score + HAP_NOT_TAMAMLAMA_PUANI, 2)
        db.commit()
        db.refresh(progress)
        mesaj = "Hap ders notu tamamlandı ve ilerlemeniz kaydedildi."
    else:
        mesaj = "Tüm hap ders notlarını zaten tamamladınız."

    return HapNotTamamlaResponse(
        not_id=not_id,
        tamamlanan_not_sayisi=progress.completed_notes_count,
        guncel_toplam_puan=progress.total_score,
        mesaj=mesaj,
    )
