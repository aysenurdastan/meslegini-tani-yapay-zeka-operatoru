"""Kriz simülasyonu oturumlarını, ipucu kademelerini ve 4 boyutlu puanları tutan ORM modeli."""

from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _generate_uuid() -> str:
    return str(uuid4())


class SimulationSession(Base):
    """Gemini destekli kriz simülasyonu oturumu, ipucu takibi ve yetkinlik puanları."""

    __tablename__ = "simulation_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    session_uuid: Mapped[str] = mapped_column(
        String(36), unique=True, index=True, default=_generate_uuid, nullable=False
    )
    user_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=True,
    )

    mode: Mapped[str] = mapped_column(String(20), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    scenario_text: Mapped[str] = mapped_column(Text, nullable=False)
    question_text: Mapped[str] = mapped_column(Text, nullable=False)

    # 3 kademeli ipucu metinleri veritabanında saklanır; yalnızca kademe açıldıkça istemciye döner
    hint_1: Mapped[str] = mapped_column(Text, nullable=False)
    hint_2: Mapped[str] = mapped_column(Text, nullable=False)
    hint_3: Mapped[str] = mapped_column(Text, nullable=False)

    unlocked_hint_level: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    hint_penalty: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False)

    user_response: Mapped[str | None] = mapped_column(Text, nullable=True)

    # 4 temel operatör yetkinlik boyutu puanları (0 - 100)
    score_data: Mapped[float | None] = mapped_column(Float, nullable=True)
    score_model: Mapped[float | None] = mapped_column(Float, nullable=True)
    score_prompt: Mapped[float | None] = mapped_column(Float, nullable=True)
    score_ethics: Mapped[float | None] = mapped_column(Float, nullable=True)
    final_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    feedback_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    strengths_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    improvements_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    ideal_resolution: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utc_now, nullable=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    user = relationship("User")
