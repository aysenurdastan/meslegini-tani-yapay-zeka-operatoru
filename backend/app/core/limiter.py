"""Kritik API uçları için slowapi tabanlı istek sınırlandırma (Rate Limiting)."""

from fastapi import Request
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

# İstemci IP adresine göre istek sayacı
limiter = Limiter(key_func=get_remote_address)


def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    """Rate limit aşıldığında iç detay sızdırmadan Türkçe 429 yanıtı döndürür."""
    return JSONResponse(
        status_code=429,
        content={
            "detail": "Çok fazla istek gönderdiniz. Lütfen kısa bir süre bekleyip tekrar deneyin."
        },
    )
