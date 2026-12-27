"""MLP tabanlı Yapay Zeka Operatörü uzmanlık tahmini API uçları (/api/tahmin)."""

from fastapi import APIRouter, Body, Depends, Request
from sqlalchemy.orm import Session

from app.core.limiter import limiter
from app.core.security import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.prediction import UzmanlikTahminIstegi, UzmanlikTahminYaniti
from app.services.mlp_service import generate_specialty_prediction

router = APIRouter(prefix="/api/tahmin", tags=["Uzmanlık Tahmini (MLP)"])


@router.get("/uzmanlik", response_model=UzmanlikTahminYaniti)
@limiter.limit("20/minute")
def tahmin_et_guncel_uzmanlik(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UzmanlikTahminYaniti:
    """Oturum açmış öğrencinin tamamladığı kriz puanlarından MLP ile uzmanlık rolü tahmin eder."""
    return generate_specialty_prediction(
        db=db,
        current_user=current_user,
        payload=None,
    )


@router.post("/uzmanlik", response_model=UzmanlikTahminYaniti)
@limiter.limit("20/minute")
def hesapla_uzmanlik_tahmini(
    request: Request,
    payload: UzmanlikTahminIstegi | None = Body(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UzmanlikTahminYaniti:
    """Gönderilen yetkinlik vektörüyle veya boş gövdede öğrencinin güncel puanlarıyla uzmanlık tahmin eder."""
    return generate_specialty_prediction(
        db=db,
        current_user=current_user,
        payload=payload,
    )
