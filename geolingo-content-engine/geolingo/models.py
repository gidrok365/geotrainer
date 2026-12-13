"""SQLAlchemy ORM models. Portable across PostgreSQL (prod, + PostGIS geom column) and SQLite (tests)."""
from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

JSONType = JSON().with_variant(JSONB(), "postgresql")


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class Country(Base):
    """Encyclopedia entry. `data` follows schemas.CountryEntry."""

    __tablename__ = "countries"
    code: Mapped[str] = mapped_column(String(2), primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    continent: Mapped[str | None] = mapped_column(String(40), index=True)
    subregion: Mapped[str | None] = mapped_column(String(60))
    data: Mapped[dict] = mapped_column(JSONType, default=dict)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class Location(Base):
    __tablename__ = "locations"
    __table_args__ = (
        UniqueConstraint("source", "source_image_id", name="uq_location_source_image"),
        Index("ix_locations_country_status", "country_code", "status"),
    )

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    source: Mapped[str] = mapped_column(String(30))  # mapillary | kartaview | wikimedia | panoramax
    source_image_id: Mapped[str] = mapped_column(String(80))
    source_url: Mapped[str | None] = mapped_column(Text)  # human-viewable page at the source
    image_url: Mapped[str | None] = mapped_column(Text)  # URL the client may load (own media or source CDN)
    local_path: Mapped[str | None] = mapped_column(Text)  # path relative to media_dir, if cached
    license: Mapped[str] = mapped_column(String(40))
    attribution: Mapped[str | None] = mapped_column(String(200))

    lat: Mapped[float | None] = mapped_column(Float)
    lon: Mapped[float | None] = mapped_column(Float)
    coord_source: Mapped[str | None] = mapped_column(String(40))  # source_api | exif | none
    heading: Mapped[float | None] = mapped_column(Float)
    captured_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_pano: Mapped[bool | None] = mapped_column(Boolean)

    country_code: Mapped[str | None] = mapped_column(String(2), ForeignKey("countries.code"), index=True)
    country_confidence: Mapped[float | None] = mapped_column(Float)
    country_method: Mapped[str | None] = mapped_column(String(40))  # point_in_polygon | sampling_bbox
    region_code: Mapped[str | None] = mapped_column(String(12))
    region_name: Mapped[str | None] = mapped_column(String(120))

    landscape: Mapped[str | None] = mapped_column(String(20), index=True)  # urban | suburban | rural | unknown
    quality_score: Mapped[float | None] = mapped_column(Float)
    difficulty: Mapped[int | None] = mapped_column(Integer, index=True)  # 1..5
    phash: Mapped[str | None] = mapped_column(String(32), index=True)
    duplicate_of: Mapped[str | None] = mapped_column(String(40))

    # candidate -> auto_checked -> approved | rejected
    status: Mapped[str] = mapped_column(String(20), default="candidate", index=True)
    meta: Mapped[dict] = mapped_column("metadata", JSONType, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    features: Mapped[list["Feature"]] = relationship(back_populates="location", cascade="all, delete-orphan")


class Feature(Base):
    """A geographic clue attached to a location: either detected in the image or a country-level prior."""

    __tablename__ = "features"
    __table_args__ = (Index("ix_features_type_status", "feature_type", "review_status"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    location_id: Mapped[str] = mapped_column(String(40), ForeignKey("locations.id", ondelete="CASCADE"), index=True)
    feature_type: Mapped[str] = mapped_column(String(40))  # script, vegetation, road_surface, ...
    value: Mapped[str] = mapped_column(String(80))
    confidence: Mapped[float] = mapped_column(Float)
    kind: Mapped[str] = mapped_column(String(20), default="detected")  # detected | prior | manual
    method: Mapped[str] = mapped_column(String(60))  # e.g. "text_script@1", "country_prior@1"
    evidence: Mapped[dict] = mapped_column(JSONType, default=dict)
    # unverified -> confirmed | rejected  (only confirmed detections may be presented as facts)
    review_status: Mapped[str] = mapped_column(String(20), default="unverified")
    reviewed_by: Mapped[str | None] = mapped_column(String(80))
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    location: Mapped[Location] = relationship(back_populates="features")


class Exercise(Base):
    """`payload` follows schemas.ExercisePayload (the JSON contract consumed by the main app)."""

    __tablename__ = "exercises"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    type: Mapped[str] = mapped_column(String(40), index=True)
    skill_category: Mapped[str] = mapped_column(String(40), index=True)
    difficulty: Mapped[int] = mapped_column(Integer, index=True)
    level: Mapped[str] = mapped_column(String(20), index=True)  # beginner|intermediate|advanced|expert
    country_code: Mapped[str | None] = mapped_column(String(2), index=True)
    location_id: Mapped[str | None] = mapped_column(String(40), ForeignKey("locations.id", ondelete="SET NULL"))
    payload: Mapped[dict] = mapped_column(JSONType)
    # draft -> needs_review | auto_verified -> approved | rejected
    qa_status: Mapped[str] = mapped_column(String(20), default="draft", index=True)
    qa_report: Mapped[dict] = mapped_column(JSONType, default=dict)
    version: Mapped[int] = mapped_column(Integer, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class Lesson(Base):
    __tablename__ = "lessons"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    level: Mapped[str] = mapped_column(String(20), index=True)
    position: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(200))
    data: Mapped[dict] = mapped_column(JSONType)  # objectives, theory blocks, exercise ids, ...
    status: Mapped[str] = mapped_column(String(20), default="draft")  # draft | ready | planned


class ApiUsage(Base):
    """Every outbound call to an external provider is metered here (cost is 0 for free sources)."""

    __tablename__ = "api_usage"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    provider: Mapped[str] = mapped_column(String(40), index=True)
    endpoint: Mapped[str] = mapped_column(String(120))
    units: Mapped[int] = mapped_column(Integer, default=1)
    cost_usd: Mapped[float] = mapped_column(Float, default=0.0)
    ok: Mapped[bool] = mapped_column(Boolean, default=True)
    ts: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)


class ReviewLog(Base):
    __tablename__ = "review_log"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    entity_type: Mapped[str] = mapped_column(String(20))
    entity_id: Mapped[str] = mapped_column(String(40), index=True)
    action: Mapped[str] = mapped_column(String(30))
    note: Mapped[str | None] = mapped_column(Text)
    actor: Mapped[str] = mapped_column(String(80), default="admin")
    ts: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
