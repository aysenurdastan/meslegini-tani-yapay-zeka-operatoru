"""Eğlence Modu uçları (/api/fun/generate-project)."""

from fastapi import APIRouter, Request

from app.core.limiter import limiter
from app.schemas.fun import FunProjectGenerateRequest, FunProjectGenerateResponse
from app.services.fun_service import generate_fun_project

router = APIRouter(prefix="/api/fun", tags=["Eğlence Modu"])


@router.post("/generate-project", response_model=FunProjectGenerateResponse)
@limiter.limit("15/minute")
def create_fun_ai_project(
    request: Request,
    payload: FunProjectGenerateRequest,
) -> FunProjectGenerateResponse:
    """Kullanıcının seçtiği absürt parametrelerle eğlenceli bir AI Operatör projesi üretir."""
    return generate_fun_project(payload)
