"""SQLite ve PostgreSQL uyumlu SQLAlchemy ORM veritabanı oturum yönetimi."""

from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import ROOT_DIR, settings


def _normalize_database_url(raw_url: str) -> str:
    """PostgreSQL URL şemasını ve göreli SQLite dosya yolunu uyumlu hale getirir."""
    if raw_url.startswith("postgres://"):
        return raw_url.replace("postgres://", "postgresql://", 1)

    if raw_url.startswith("sqlite:///./"):
        relative_part = raw_url.removeprefix("sqlite:///./")
        db_file = (ROOT_DIR / relative_part).resolve()
        db_file.parent.mkdir(parents=True, exist_ok=True)
        return f"sqlite:///{db_file.as_posix()}"

    if raw_url.startswith("sqlite:///") and raw_url != "sqlite:///:memory:":
        file_part = raw_url.removeprefix("sqlite:///")
        Path(file_part).parent.mkdir(parents=True, exist_ok=True)

    return raw_url


normalized_url = _normalize_database_url(settings.DATABASE_URL)
is_sqlite = normalized_url.startswith("sqlite")

engine = create_engine(
    normalized_url,
    connect_args={"check_same_thread": False} if is_sqlite else {},
    pool_pre_ping=not is_sqlite,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Tüm ORM modellerinin türetileceği temel sınıf."""


def get_db() -> Generator[Session, None, None]:
    """Her istek için izole ORM veritabanı oturumu sağlar."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
