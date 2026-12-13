"""Runtime configuration (env vars, prefix GEOLINGO_). See .env.example."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="GEOLINGO_", env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://geolingo:geolingo@localhost:5432/geolingo"
    data_dir: Path = ROOT / "data"
    # Where downloaded/imported images live; served under /media
    media_dir: Path = ROOT / "data" / "media"
    # The existing app's photo bundle (public/photos.json + public/photos/), read-only
    bundle_dir: Path = ROOT.parent / "public"
    # Public base URL prepended to relative image links (/media/...) in API responses and exports.
    # Empty = keep links relative to the engine host. Stored data always keeps relative links.
    public_base_url: str = ""
    admin_token: str = "change-me"
    cors_origins: str = "*"

    # Source credentials (all sources are free; keys are optional)
    mapillary_token: str | None = None
    wikimedia_user_agent: str = "GeoLingoContentEngine/0.1 (contact: set GEOLINGO_WIKIMEDIA_USER_AGENT)"

    # Vision
    enable_ocr: bool = True
    enable_clip: bool = False
    clip_model: str = "ViT-B-32"
    clip_pretrained: str = "laion2b_s34b_b79k"

    # Paid services are disabled unless explicitly allowed
    allow_paid_services: bool = False
    monthly_budget_usd: float = 0.0

    @property
    def cache_dir(self) -> Path:
        return self.data_dir / "cache"

    @property
    def seed_dir(self) -> Path:
        return self.data_dir / "seed"


@lru_cache
def get_settings() -> Settings:
    return Settings()
