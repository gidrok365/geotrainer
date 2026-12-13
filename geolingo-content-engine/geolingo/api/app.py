"""FastAPI application: public API (/v1), admin API (/admin/v1), media (/media), admin UI (/admin)."""
from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from .. import __version__
from ..config import ROOT, get_settings
from . import admin, public

ADMIN_STATIC = Path(__file__).resolve().parent.parent / "admin_static"


def _fetch_mapillary(image_id: str, dst: Path, token: str) -> Path | None:
    import httpx

    from ..sources.mapillary import MapillarySource

    if not image_id.isdigit():
        return None
    try:
        cand = MapillarySource(token=token).get(image_id)
        if not cand.thumb_url:
            return None
        r = httpx.get(cand.thumb_url, timeout=30, follow_redirects=True)
        r.raise_for_status()
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(r.content)
        return dst
    except Exception:
        return None


def create_app() -> FastAPI:
    s = get_settings()
    app = FastAPI(
        title="GeoLingo Content Engine API",
        version=__version__,
        description="Real street-level locations, verified geographic facts and generated exercises for GeoLingo. "
                    "Public endpoints (/v1) are read-only; /admin/v1 requires the X-Admin-Token header.",
    )
    app.add_middleware(CORSMiddleware, allow_origins=[o.strip() for o in s.cors_origins.split(",")],
                       allow_methods=["*"], allow_headers=["*"])
    app.include_router(public.router)
    app.include_router(admin.router)

    bundle_photos = Path(getattr(s, "bundle_dir", ROOT.parent / "public")) / "photos"

    @app.get("/media/{path:path}", include_in_schema=False)
    def media(path: str):
        if ".." in Path(path).parts:
            raise HTTPException(400)
        p = (s.media_dir / path).resolve()
        if p.is_file() and str(p).startswith(str(s.media_dir.resolve())):
            return FileResponse(p, headers={"Cache-Control": "public, max-age=604800"})
        # images imported from the app bundle are served in place (no copy needed)
        parts = Path(path).parts
        if len(parts) == 3 and parts[0] == "mapillary":
            q = (bundle_photos / parts[1] / parts[2]).resolve()
            if q.is_file() and str(q).startswith(str(bundle_photos.resolve())):
                return FileResponse(q, headers={"Cache-Control": "public, max-age=604800"})
        # lazy cache: fetch a fresh thumbnail through the official Mapillary API, store it, serve it
        if len(parts) == 3 and parts[0] == "mapillary" and s.mapillary_token and parts[2].endswith(".jpg"):
            cached = _fetch_mapillary(parts[2][:-4], s.media_dir / path, s.mapillary_token)
            if cached:
                return FileResponse(cached, headers={"Cache-Control": "public, max-age=604800"})
        raise HTTPException(404)

    if ADMIN_STATIC.exists():
        app.mount("/admin", StaticFiles(directory=ADMIN_STATIC, html=True), name="admin")

    @app.get("/", include_in_schema=False)
    def root():
        return RedirectResponse("/admin/" if ADMIN_STATIC.exists() else "/docs")

    return app


app = create_app()
