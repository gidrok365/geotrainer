"""Mapillary Graph API v4 (official). Imagery licensed CC BY-SA 4.0. Free; needs a client token.

Docs: https://www.mapillary.com/developer/api-documentation
Token: https://www.mapillary.com/dashboard/developers -> Register application -> Client Token (MLY|...)
"""
from __future__ import annotations

from .base import HttpSource, ImageCandidate, bbox_around, parse_ts

API = "https://graph.mapillary.com"
FIELDS = ("id,geometry,computed_geometry,is_pano,captured_at,compass_angle,computed_compass_angle,"
          "thumb_1024_url,thumb_2048_url,creator,sequence,width,height,camera_type")


class MapillarySource(HttpSource):
    name = "mapillary"
    license = "CC-BY-SA-4.0"
    requires_key = True
    min_interval_s = 0.1

    def __init__(self, token: str | None = None, **kw):
        super().__init__(**kw)
        self.token = token

    def available(self) -> bool:
        return bool(self.token)

    def _auth(self) -> dict:
        return {"Authorization": f"OAuth {self.token}"}

    def search(self, lat: float, lon: float, radius_m: int = 1000, limit: int = 50, panos_only: bool = False):
        minx, miny, maxx, maxy = bbox_around(lat, lon, radius_m)
        params = {"fields": FIELDS, "bbox": f"{minx:.6f},{miny:.6f},{maxx:.6f},{maxy:.6f}", "limit": min(limit, 2000)}
        if panos_only:
            params["is_pano"] = "true"
        data = self._get(f"{API}/images", params=params, headers=self._auth(), endpoint="images:bbox")
        return [self._parse(x) for x in data.get("data", [])]

    def get(self, image_id: str) -> ImageCandidate:
        x = self._get(f"{API}/{image_id}", params={"fields": FIELDS}, headers=self._auth(), endpoint="image:get")
        return self._parse(x)

    def _parse(self, x: dict) -> ImageCandidate:
        geom = x.get("computed_geometry") or x.get("geometry") or {}
        coords = geom.get("coordinates") or [None, None]
        creator = (x.get("creator") or {}).get("username")
        return ImageCandidate(
            source=self.name,
            source_image_id=str(x["id"]),
            lon=coords[0], lat=coords[1],
            is_pano=x.get("is_pano"),
            captured_at=parse_ts(x.get("captured_at")),
            heading=x.get("computed_compass_angle") or x.get("compass_angle"),
            thumb_url=x.get("thumb_2048_url") or x.get("thumb_1024_url"),
            source_url=f"https://www.mapillary.com/app/?pKey={x['id']}",
            license=self.license,
            attribution=f"{creator or 'Mapillary contributor'} / Mapillary, CC BY-SA 4.0",
            width=x.get("width"), height=x.get("height"),
            extra={"sequence": x.get("sequence"), "camera_type": x.get("camera_type"),
                   "coord_kind": "computed" if x.get("computed_geometry") else "raw"},
        )
