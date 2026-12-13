"""KartaView (ex-OpenStreetCam) public API v2. Imagery CC BY-SA 4.0. No key required for reading.

API host: https://api.openstreetcam.org/2.0/  (documented at https://kartaview.org/ and the
kartaview GitHub organisation). The response shape is parsed defensively.
"""
from __future__ import annotations

from .base import HttpSource, ImageCandidate, parse_ts

API = "https://api.openstreetcam.org/2.0"


class KartaViewSource(HttpSource):
    name = "kartaview"
    license = "CC-BY-SA-4.0"
    requires_key = False

    def search(self, lat: float, lon: float, radius_m: int = 1000, limit: int = 50):
        data = self._get(f"{API}/photo/", params={"lat": lat, "lng": lon, "radius": radius_m,
                                                  "itemsPerPage": min(limit, 100), "join": "user"},
                         endpoint="photo:radius")
        items = ((data.get("result") or {}).get("data")) if isinstance(data, dict) else None
        return [c for c in (self._parse(x) for x in (items or [])) if c]

    def _parse(self, x: dict) -> ImageCandidate | None:
        try:
            lat, lon = float(x["lat"]), float(x["lng"])
        except (KeyError, TypeError, ValueError):
            return None
        url = x.get("fileurlProc") or x.get("fileurlLTh") or x.get("fileurlTh") or x.get("imageProcUrl")
        user = (x.get("user") or {}).get("username") if isinstance(x.get("user"), dict) else None
        pid = str(x.get("id"))
        return ImageCandidate(
            source=self.name, source_image_id=pid, lat=lat, lon=lon,
            is_pano=(str(x.get("projection", "")).upper() == "SPHERE") or None,
            captured_at=parse_ts(x.get("shotDate") or x.get("dateAdded")),
            heading=float(x["heading"]) if x.get("heading") not in (None, "") else None,
            thumb_url=url, source_url=f"https://kartaview.org/details/{x.get('sequenceId')}/{x.get('sequenceIndex')}",
            license=self.license, attribution=f"{user or 'KartaView contributor'} / KartaView, CC BY-SA 4.0",
            extra={"sequence": x.get("sequenceId")},
        )
