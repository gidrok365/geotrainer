"""Duplicate filtering: perceptual hash (pHash, 64 bit) + spatial proximity + same capture sequence."""
from __future__ import annotations

import math

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Location
from .common import hamming_hex

PHASH_MAX_DISTANCE = 6  # <=6 of 64 bits differ => visually the same picture
NEAR_METERS = 30


def haversine_m(lat1, lon1, lat2, lon2) -> float:
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


class DuplicateIndex:
    """In-memory index of existing locations, loaded per country (fits 100k rows comfortably)."""

    def __init__(self):
        self.by_country: dict[str | None, list[tuple[str, str | None, float | None, float | None, str | None]]] = {}

    def load(self, s: Session, country: str | None = None) -> "DuplicateIndex":
        q = select(Location.id, Location.phash, Location.lat, Location.lon, Location.country_code,
                   Location.meta).where(Location.duplicate_of.is_(None))
        if country:
            q = q.where(Location.country_code == country)
        for lid, ph, lat, lon, cc, meta in s.execute(q):
            self.add(lid, ph, lat, lon, cc, (meta or {}).get("sequence"))
        return self

    def add(self, lid, phash, lat, lon, cc, sequence=None):
        self.by_country.setdefault(cc, []).append((lid, phash, lat, lon, sequence))

    def find(self, phash: str | None, lat: float | None, lon: float | None, cc: str | None,
             sequence: str | None = None) -> tuple[str, str] | None:
        """Return (existing_id, reason) if the candidate duplicates something already kept."""
        for lid, ph, la, lo, seq in self.by_country.get(cc, []):
            if phash and ph and hamming_hex(phash, ph) <= PHASH_MAX_DISTANCE:
                return lid, "phash"
            if lat is not None and la is not None and haversine_m(lat, lon, la, lo) < NEAR_METERS:
                if sequence is None or seq is None or seq == sequence:
                    return lid, "proximity"
        return None
