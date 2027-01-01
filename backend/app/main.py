"""FastAPI ana uygulama giriş noktası, CORS, Rate Limiting ve hata yöneticileri."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded

import app.models  # noqa: F401 - ORM tablolarının metadata'ya kaydı için
from app.core.config import settings
from app.core.limiter import limiter, rate_limit_exceeded_handler
from app.db.database import Base, engine
from app.routers.auth import router as auth_router
from app.routers.content import router as content_router
from app.routers.fun import router as fun_router
from app.routers.prediction import router as prediction_router
from app.routers.simulation import router as simulation_router
from app.services.content_service import load_content_dataset
from app.services.mlp_service import load_mlp_artifacts


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Uygulama başlangıcında ORM tablolarını oluşturur, içerik ve MLP modelini belleğe yükler."""
    Base.metadata.create_all(bind=engine)
    load_content_dataset()
    load_mlp_artifacts()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="0.1.0",
    lifespan=lifespan,
)

# Rate limiting (slowapi) bağlantısı
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

# Kısıtlı CORS politikası ('*' kesinlikle yasaktır, config katmanında doğrulanır)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Pydantic doğrulama hatalarını iç detay sızdırmadan sade Türkçe ile döndürür."""
    messages: list[str] = []
    for err in exc.errors():
        field = ".".join(str(loc) for loc in err.get("loc", []) if loc != "body")
        msg = err.get("msg", "Geçersiz değer.")
        if msg.startswith("Value error, "):
            msg = msg.removeprefix("Value error, ")
        messages.append(f"{field}: {msg}" if field else msg)

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Gönderilen veriler doğrulama kurallarına uymuyor.",
            "errors": messages,
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Beklenmeyen hatalarda stack trace sızmasını önleyen güvenli Türkçe yanıt."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Sunucuda beklenmeyen bir hata oluştu. Lütfen tekrar deneyin."},
    )


app.include_router(auth_router)
app.include_router(content_router)
app.include_router(fun_router)
app.include_router(simulation_router)
app.include_router(prediction_router)


@app.get("/api/health", tags=["Sistem"])
def health_check() -> dict[str, str]:
    """Sunucu çalışma durumunu doğrulayan sağlık kontrolü ucu."""
    return {"status": "ok", "service": settings.PROJECT_NAME}
