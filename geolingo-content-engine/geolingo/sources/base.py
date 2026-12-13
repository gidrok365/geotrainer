"""Image source abstraction. Only official, documented APIs of open-licensed platforms are used.

Google Street View is intentionally NOT supported: its terms forbid storing imagery and unofficial
endpoints violate the platform rules.
"""
from __future__ import annotations

import time
from datetime import datetime
from typing import Callable, Protocol

import httpx
from pydantic import BaseModel, Field

UsageRecorder = Callable[[str, str, bool], None]  # (provider, endpoint, ok)


class ImageCandidate(BaseModel):
    source: str
    source_image_id: str
    lat: float | None = None
    lon: float | None = None
    is_pano: bool | None = None
    captured_at: datetime | None = None
    heading: float | None = None
    thumb_url: str | None = None  # downloadable image (may be short-lived for Mapillary)
    source_url: str | None = None  # stable human-viewable page
    license: str
    attribution: str | None = None
    width: int | None = None
    height: int | None = None
    extra: dict = Field(default_factory=dict)


class ImageSource(Protocol):
    name: str
    license: str
    requires_key: bool

    def available(self) -> bool: ...

    def search(self, lat: float, lon: float, radius_m: int = 1000, limit: int = 50) -> list[ImageCandidate]: ...


class HttpSource:
    """Shared HTTP plumbing: timeouts, polite retries with backoff and usage metering."""

    name = "http"
    license = ""
    requires_key = False
    min_interval_s = 0.2

    def __init__(self, recorder: UsageRecorder | None = None, client: httpx.Client | None = None,
                 user_agent: str = "GeoLingoContentEngine/0.1"):
        self.recorder = recorder
        self.client = client or httpx.Client(timeout=30, follow_redirects=True, headers={"User-Agent": user_agent})
        self._last = 0.0

    def available(self) -> bool:
        return True

    def _get(self, url: str, params: dict | None = None, headers: dict | None = None, endpoint: str = "") -> dict | list:
        last_exc: Exception | None = None
        for attempt in range(3):
            wait = self.min_interval_s - (time.monotonic() - self._last)
            if wait > 0:
                time.sleep(wait)
            self._last = time.monotonic()
            try:
                r = self.client.get(url, params=params, headers=headers)
                if r.status_code == 429 or r.status_code >= 500:
                    raise httpx.HTTPStatusError(f"{r.status_code}", request=r.request, response=r)
                r.raise_for_status()
                self._record(endpoint or url, True)
                return r.json()
            except httpx.HTTPStatusError as e:
                last_exc = e
                if e.response is not None and e.response.status_code in (400, 401, 403, 404):
                    self._record(endpoint or url, False)
                    raise
            except httpx.HTTPError as e:
                last_exc = e
            time.sleep(1.5 * (attempt + 1))
        self._record(endpoint or url, False)
        assert last_exc is not None
        raise last_exc

    def _record(self, endpoint: str, ok: bool) -> None:
        if self.recorder:
            self.recorder(self.name, endpoint[:120], ok)


def bbox_around(lat: float, lon: float, radius_m: int) -> tuple[float, float, float, float]:
    import math

    dlat = radius_m / 111_320
    dlon = radius_m / (111_320 * max(math.cos(math.radians(lat)), 0.05))
    return (lon - dlon, lat - dlat, lon + dlon, lat + dlat)


def parse_ts(v) -> datetime | None:
    from datetime import timezone

    if v is None or v == "":
        return None
    try:
        if isinstance(v, (int, float)):
            return datetime.fromtimestamp(v / 1000 if v > 1e11 else v, tz=timezone.utc)
        s = str(v).replace("Z", "+00:00")
        if " " in s and "T" not in s:
            s = s.replace(" ", "T", 1)
        d = datetime.fromisoformat(s)
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except (ValueError, OSError):
        return None
