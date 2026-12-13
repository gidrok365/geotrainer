"""Database engine/session. PostgreSQL + PostGIS in production; SQLite works for tests and local tinkering."""
from __future__ import annotations

from contextlib import contextmanager
from typing import Iterator

from sqlalchemy import create_engine, event, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from .config import get_settings

_engine: Engine | None = None
_Session: sessionmaker | None = None


def make_engine(url: str) -> Engine:
    kw = {}
    if url.startswith("sqlite"):
        kw["connect_args"] = {"check_same_thread": False}
    eng = create_engine(url, future=True, pool_pre_ping=True, **kw)
    if url.startswith("sqlite"):
        @event.listens_for(eng, "connect")
        def _fk(dbapi_conn, _):  # pragma: no cover - trivial
            dbapi_conn.execute("PRAGMA foreign_keys=ON")
    return eng


def get_engine() -> Engine:
    global _engine, _Session
    if _engine is None:
        _engine = make_engine(get_settings().database_url)
        _Session = sessionmaker(bind=_engine, expire_on_commit=False)
    return _engine


def set_engine(eng: Engine) -> None:
    """Used by tests to point the app at a throwaway database."""
    global _engine, _Session
    _engine = eng
    _Session = sessionmaker(bind=eng, expire_on_commit=False)


def is_postgres(eng: Engine | None = None) -> bool:
    return (eng or get_engine()).dialect.name == "postgresql"


def init_db(eng: Engine | None = None) -> None:
    from .models import Base

    eng = eng or get_engine()
    if eng.dialect.name == "postgresql":
        with eng.begin() as c:
            c.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
    Base.metadata.create_all(eng)
    if eng.dialect.name == "postgresql":
        # Spatial column + index derived from lat/lon (kept in sync by the database itself).
        with eng.begin() as c:
            c.execute(text(
                "ALTER TABLE locations ADD COLUMN IF NOT EXISTS geom geography(Point,4326) "
                "GENERATED ALWAYS AS (CASE WHEN lat IS NULL OR lon IS NULL THEN NULL "
                "ELSE ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography END) STORED"))
            c.execute(text("CREATE INDEX IF NOT EXISTS ix_locations_geom ON locations USING GIST (geom)"))


def session_factory() -> sessionmaker:
    get_engine()
    assert _Session is not None
    return _Session


@contextmanager
def session_scope() -> Iterator[Session]:
    s = session_factory()()
    try:
        yield s
        s.commit()
    except Exception:
        s.rollback()
        raise
    finally:
        s.close()


def get_session() -> Iterator[Session]:
    """FastAPI dependency."""
    s = session_factory()()
    try:
        yield s
    finally:
        s.close()
