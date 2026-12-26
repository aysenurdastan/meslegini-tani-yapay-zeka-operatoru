"""Keşif kartları, mini görevler ve hap ders notları API uçları (/api/icerik)."""

from fastapi import APIRouter, Depends, Path, Query, Request
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.limiter import limiter
from app.core.security import bearer_scheme, get_current_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.content import (
    HapNotSchema,
    HapNotTamamlaResponse,
    KategoriTuru,
    KesifKartiSchema,
    MiniGorevGenelTamamlaRequest,
    MiniGorevPublicSchema,
    MiniGorevSecimRequest,
    MiniGorevTamamlaResponse,
)
from app.services.content_service import (
    complete_hap_not,
    evaluate_and_record_mini_gorev,
    get_hap_not_by_id,
    get_hap_notlar,
    get_kesif_karti_by_id,
    get_kesif_kartlari,
    get_mini_gorev_public_by_id,
    get_mini_gorevler_public,
)

router = APIRouter(prefix="/api/icerik", tags=["Keşif ve Eğitim İçeriği"])

SLUG_PATH_REGEX = r"^[a-z0-9-]{3,60}$"


def get_optional_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User | None:
    """Keşif modunda anonim erişime izin verir; Bearer token gönderilmişse sıkı doğrular."""
    if credentials is None:
        return None
    return get_current_user(credentials=credentials, db=db)


@router.get("/kesif-kartlari", response_model=list[KesifKartiSchema])
def list_kesif_kartlari(
    kategori: KategoriTuru | None = Query(
        default=None,
        description="İsteğe bağlı iş kartı kategorisi filtresi",
    ),
) -> list[KesifKartiSchema]:
    """Keşif Modu için jargonsuz 4 somut Yapay Zeka Operatörü iş kartını döndürür."""
    return get_kesif_kartlari(kategori=kategori)


@router.get("/kesif-kartlari/{kart_id}", response_model=KesifKartiSchema)
def read_kesif_karti(
    kart_id: str = Path(..., pattern=SLUG_PATH_REGEX),
) -> KesifKartiSchema:
    """Belirtilen kimliğe sahip tekil iş kartını döndürür."""
    return get_kesif_karti_by_id(kart_id=kart_id)


@router.get("/mini-gorevler", response_model=list[MiniGorevPublicSchema])
def list_mini_gorevler(
    kart_id: str | None = Query(
        default=None,
        pattern=SLUG_PATH_REGEX,
        description="İlgili iş kartına göre filtreleme",
    ),
) -> list[MiniGorevPublicSchema]:
    """Sıfır kodlu 'Dene ve Gör' mini görev senaryolarını cevap anahtarı gizli olarak listeler."""
    return get_mini_gorevler_public(kart_id=kart_id)


@router.post("/mini-gorevler/tamamla", response_model=MiniGorevTamamlaResponse)
@limiter.limit("20/minute")
def submit_mini_gorev_body(
    request: Request,
    payload: MiniGorevGenelTamamlaRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> MiniGorevTamamlaResponse:
    """Mini görev yanıtını değerlendirir; öğrenci girişi varsa puanı veritabanına kaydeder."""
    return evaluate_and_record_mini_gorev(
        gorev_id=payload.gorev_id,
        secenek_id=payload.secenek_id,
        db=db,
        current_user=current_user,
    )


@router.get("/mini-gorevler/{gorev_id}", response_model=MiniGorevPublicSchema)
def read_mini_gorev(
    gorev_id: str = Path(..., pattern=SLUG_PATH_REGEX),
) -> MiniGorevPublicSchema:
    """Belirtilen kimliğe sahip tekil mini görevi döndürür."""
    return get_mini_gorev_public_by_id(gorev_id=gorev_id)


@router.post("/mini-gorevler/{gorev_id}/tamamla", response_model=MiniGorevTamamlaResponse)
@limiter.limit("20/minute")
def submit_mini_gorev_by_id(
    request: Request,
    payload: MiniGorevSecimRequest,
    gorev_id: str = Path(..., pattern=SLUG_PATH_REGEX),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> MiniGorevTamamlaResponse:
    """URL'deki görev kimliğine göre mini görevi değerlendirir ve puan kaydını yapar."""
    return evaluate_and_record_mini_gorev(
        gorev_id=gorev_id,
        secenek_id=payload.secenek_id,
        db=db,
        current_user=current_user,
    )


@router.get("/hap-notlar", response_model=list[HapNotSchema])
def list_hap_notlar(
    kategori: KategoriTuru | None = Query(
        default=None,
        description="İsteğe bağlı ders kategorisi filtresi",
    ),
) -> list[HapNotSchema]:
    """Yapay Zeka Operatörlüğü müfredatına uygun 4 temel dersin hap notlarını döndürür."""
    return get_hap_notlar(kategori=kategori)


@router.get("/hap-notlar/{not_id}", response_model=HapNotSchema)
def read_hap_not(
    not_id: str = Path(..., pattern=SLUG_PATH_REGEX),
) -> HapNotSchema:
    """Belirtilen kimliğe sahip tekil hap ders notunu döndürür."""
    return get_hap_not_by_id(not_id=not_id)


@router.post("/hap-notlar/{not_id}/tamamla", response_model=HapNotTamamlaResponse)
@limiter.limit("20/minute")
def submit_hap_not_completion(
    request: Request,
    not_id: str = Path(..., pattern=SLUG_PATH_REGEX),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> HapNotTamamlaResponse:
    """Oturum açmış öğrencinin hap ders notu tamamlama ilerlemesini kaydeder."""
    return complete_hap_not(not_id=not_id, db=db, current_user=current_user)
