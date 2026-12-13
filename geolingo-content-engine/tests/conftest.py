"""Shared fixtures. Tests run offline on small real-data extracts in tests/fixtures.

Database: SQLite by default; set GEOLINGO_TEST_DATABASE_URL=postgresql+psycopg://... to run the same
suite against PostgreSQL + PostGIS.
"""
from __future__ import annotations

import os
from pathlib import Path

import cv2
import numpy as np
import pytest

FIX = Path(__file__).parent / "fixtures"
os.environ.setdefault("GEOLINGO_ADMIN_TOKEN", "test-token")
os.environ.setdefault("OMP_THREAD_LIMIT", "1")


@pytest.fixture(scope="session")
def facts():
    from geolingo.geo.countries import load_country_facts

    return load_country_facts(FIX)


@pytest.fixture(scope="session")
def geocoder():
    from geolingo.geo.reverse import ReverseGeocoder

    return ReverseGeocoder(FIX / "ne_admin0.geojson", FIX / "ne_admin1.geojson")


@pytest.fixture(scope="session")
def encyclopedia(facts, geocoder):
    from geolingo.encyclopedia.build import build_encyclopedia

    return build_encyclopedia(facts, geocoder)


@pytest.fixture()
def engine(tmp_path):
    from sqlalchemy import text

    from geolingo.db import init_db, make_engine, set_engine
    from geolingo.models import Base

    url = os.environ.get("GEOLINGO_TEST_DATABASE_URL") or f"sqlite:///{tmp_path / 'test.db'}"
    eng = make_engine(url)
    if eng.dialect.name == "postgresql":
        with eng.begin() as c:
            c.execute(text("DROP TABLE IF EXISTS review_log, api_usage, lessons, exercises, features, locations, countries CASCADE"))
    init_db(eng)
    set_engine(eng)
    yield eng
    Base.metadata.drop_all(eng)
    eng.dispose()


@pytest.fixture()
def session(engine):
    from geolingo.db import session_factory

    s = session_factory()()
    yield s
    s.close()


def make_street_image(seed: int = 0, w: int = 1024, h: int = 768, text: str | None = None) -> np.ndarray:
    """Synthetic but structured street-like picture: sky, buildings with edges, green verge, grey road."""
    rng = np.random.default_rng(seed)
    img = np.zeros((h, w, 3), np.uint8)
    img[: h // 3] = (235, 180, 120)  # BGR light blue sky
    for i in range(8):
        x = int(rng.integers(0, w - 120))
        top = int(rng.integers(h // 6, h // 3))
        color = tuple(int(c) for c in rng.integers(60, 200, 3))
        cv2.rectangle(img, (x, top), (x + int(rng.integers(60, 140)), h // 2 + 40), color, -1)
        for y in range(top + 10, h // 2 + 30, 25):
            cv2.rectangle(img, (x + 8, y), (x + 20, y + 12), (40, 40, 40), -1)
    img[h // 2 + 40: int(h * 0.7)] = (60, 150, 70)  # green verge
    img[int(h * 0.7):] = (110, 110, 110)  # road
    noise = rng.integers(0, 18, img.shape, dtype=np.uint8)
    img = cv2.add(img, noise)
    if text:
        cv2.putText(img, text, (60, h // 2 - 60), cv2.FONT_HERSHEY_SIMPLEX, 2.2, (20, 20, 20), 5, cv2.LINE_AA)
    return img
