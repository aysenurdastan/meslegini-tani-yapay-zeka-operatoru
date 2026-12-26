"""Kriz simülasyonu ve 3 kademeli ipucu motoru API uçları (/api/simulasyon)."""

from fastapi import APIRouter, Depends, Request, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.limiter import limiter
from app.core.security import bearer_scheme, get_current_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.simulation import (
    SimulationAnswerRequest,
    SimulationAnswerResponse,
    SimulationHintRequest,
    SimulationHintResponse,
    SimulationStartRequest,
    SimulationStartResponse,
)
from app.services.gemini_service import (
    start_simulation_session,
    submit_simulation_answer,
    unlock_simulation_hint,
)

router = APIRouter(prefix="/api/simulasyon", tags=["Kriz Simülatörü"])


def get_optional_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User | None:
    """Keşif modunda anonim erişime izin verir; Bearer token gönderilmişse doğrular."""
    if credentials is None:
        return None
    return get_current_user(credentials=credentials, db=db)


@router.post(
    "/baslat",
    response_model=SimulationStartResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("6/minute")
def baslat_kriz_simulasyonu(
    request: Request,
    payload: SimulationStartRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> SimulationStartResponse:
    """Seçilen mod ve kategoride yeni bir yapay zeka operasyon krizi başlatır."""
    return start_simulation_session(
        payload=payload,
        db=db,
        current_user=current_user,
    )


@router.post("/ipucu", response_model=SimulationHintResponse)
@limiter.limit("15/minute")
def al_kademeli_ipucu(
    request: Request,
    payload: SimulationHintRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> SimulationHintResponse:
    """Aktif kriz oturumu için sıradaki ipucu kademesini (1, 2 veya 3) açar."""
    return unlock_simulation_hint(
        payload=payload,
        db=db,
        current_user=current_user,
    )


@router.post("/cevapla", response_model=SimulationAnswerResponse)
@limiter.limit("6/minute")
def cevapla_kriz_simulasyonu(
    request: Request,
    payload: SimulationAnswerRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> SimulationAnswerResponse:
    """Kullanıcının kriz müdahale kararını 4 yetkinlik boyutunda puanlar ve kaydeder."""
    return submit_simulation_answer(
        payload=payload,
        db=db,
        current_user=current_user,
    )
