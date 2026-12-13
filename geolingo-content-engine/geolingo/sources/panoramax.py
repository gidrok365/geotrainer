"""Panoramax (open, federated street-level imagery; STAC API). No key required.

Meta-catalogue: https://api.panoramax.xyz/api  -  docs: https://docs.panoramax.fr/
Licenses are per instance/collection (usually CC BY-SA 4.0 or Etalab 2.0); read from each item.
"""
from __future__ import annotations

from .base import HttpSource, ImageCandidate, bbox_around, parse_ts

API = "https://api.panoramax.xyz/api"
FREE_LICENSES = {"CC-BY-SA-4.0", "CC-BY-4.0", "CC0-1.0", "etalab-2.0", "LO-2.0", "proprietary-free"}


class PanoramaxSource(HttpSource):
    name = "panoramax"
    license = "per-item (CC-BY-SA-4.0 / etalab-2.0)"
    requires_key = False

    def search(self, lat: float, lon: float, radius_m: int = 1000, limit: int = 50):
        minx, miny, maxx, maxy = bbox_around(lat, lon, radius_m)
        data = self._get(f"{API}/search", params={"bbox": f"{minx},{miny},{maxx},{maxy}", "limit": min(limit, 100)},
                         endpoint="search:bbox")
        out = []
        for f in data.get("features", []):
            c = self._parse(f)
            if c:
                out.append(c)
        return out

    def _parse(self, f: dict) -> ImageCandidate | None:
        props = f.get("properties") or {}
        coords = (f.get("geometry") or {}).get("coordinates") or [None, None]
        lic = props.get("license") or ""
        if lic and lic not in FREE_LICENSES:
            return None
        assets = f.get("assets") or {}
        href = (assets.get("sd") or assets.get("hd") or assets.get("thumb") or {}).get("href")
        fov = ((props.get("pers:interior_orientation") or {}).get("field_of_view"))
        providers = f.get("providers") or props.get("providers") or []
        author = providers[0].get("name") if providers and isinstance(providers[0], dict) else None
        iid = str(f.get("id"))
        return ImageCandidate(
            source=self.name, source_image_id=iid, lon=coords[0], lat=coords[1],
            is_pano=(fov == 360) if fov is not None else None,
            captured_at=parse_ts(props.get("datetime")), heading=props.get("view:azimuth"),
            thumb_url=href, source_url=f"https://api.panoramax.xyz/#focus=pic&pic={iid}",
            license=lic or "CC-BY-SA-4.0", attribution=f"{author or 'Panoramax contributor'} / Panoramax",
            extra={"collection": f.get("collection")},
        )
