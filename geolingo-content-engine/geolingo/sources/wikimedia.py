"""Wikimedia Commons MediaWiki API (official). No key; a descriptive User-Agent is required.

Used for (a) geotagged photos near a point and (b) category photos of specific clues, e.g.
"Category:Bollards in Poland" or "Category:Road signs in Thailand". Only files whose license is free
for commercial use (CC0 / PD / CC BY / CC BY-SA) are kept; the exact license and author are stored.
"""
from __future__ import annotations

import html
import re

from .base import HttpSource, ImageCandidate, parse_ts

API = "https://commons.wikimedia.org/w/api.php"
ALLOWED = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? \d\.\d|CC BY(-SA)? \d\.\d [a-z\-]+)", re.I)


def _strip(s: str | None) -> str | None:
    if not s:
        return s
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()[:180]


class WikimediaCommonsSource(HttpSource):
    name = "wikimedia"
    license = "per-file (CC0 / PD / CC BY / CC BY-SA)"
    requires_key = False
    min_interval_s = 0.5

    def __init__(self, user_agent: str, **kw):
        super().__init__(user_agent=user_agent, **kw)

    def _query(self, params: dict, endpoint: str) -> list[ImageCandidate]:
        base = {"action": "query", "format": "json", "prop": "imageinfo|coordinates",
                "iiprop": "url|extmetadata|size|timestamp", "iiurlwidth": 1280}
        data = self._get(API, params={**base, **params}, endpoint=endpoint)
        pages = ((data.get("query") or {}).get("pages") or {}).values()
        out = []
        for p in pages:
            c = self._parse(p)
            if c:
                out.append(c)
        return out

    def search(self, lat: float, lon: float, radius_m: int = 1000, limit: int = 50):
        return self._query({"generator": "geosearch", "ggscoord": f"{lat}|{lon}", "ggsradius": min(radius_m, 10000),
                            "ggsnamespace": 6, "ggslimit": min(limit, 100)}, "geosearch")

    def category(self, category: str, limit: int = 50):
        return self._query({"generator": "categorymembers", "gcmtitle": category, "gcmtype": "file",
                            "gcmlimit": min(limit, 100)}, "categorymembers")

    def _parse(self, p: dict) -> ImageCandidate | None:
        ii = (p.get("imageinfo") or [None])[0]
        if not ii:
            return None
        meta = ii.get("extmetadata") or {}
        lic = (meta.get("LicenseShortName") or {}).get("value", "")
        if not ALLOWED.match(lic or ""):
            return None
        coords = (p.get("coordinates") or [{}])[0]
        title = p.get("title", "")
        return ImageCandidate(
            source=self.name, source_image_id=str(p.get("pageid")),
            lat=coords.get("lat"), lon=coords.get("lon"), is_pano=None,
            captured_at=parse_ts((meta.get("DateTimeOriginal") or {}).get("value")) or parse_ts(ii.get("timestamp")),
            thumb_url=ii.get("thumburl") or ii.get("url"),
            source_url=ii.get("descriptionurl"), license=lic,
            attribution=f"{_strip((meta.get('Artist') or {}).get('value')) or 'Unknown author'} / Wikimedia Commons, {lic}",
            width=ii.get("width"), height=ii.get("height"), extra={"title": title},
        )
