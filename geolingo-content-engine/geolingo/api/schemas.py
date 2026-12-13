"""Pydantic models for the REST contract (also the source of the OpenAPI spec)."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

QaStatus = Literal["draft", "needs_review", "auto_verified", "approved", "rejected"]
ExerciseType = Literal["guess_country", "guess_region", "identify_script", "sign_country", "bollard_country",
                       "find_clue", "compare_countries", "architecture_country", "place_on_map", "choose_explanation"]
Level = Literal["beginner", "intermediate", "advanced", "expert"]


class I18n(BaseModel):
    en: str
    ru: str


class SourceRef(BaseModel):
    model_config = ConfigDict(extra="allow")
    title: str
    url: str | None = None
    type: str
    license: str | None = None


class Media(BaseModel):
    model_config = ConfigDict(extra="allow")
    kind: Literal["photo"]
    location_id: str
    image_url: str | None
    source_url: str | None
    source: str | None = None
    license: str | None
    attribution: str | None
    is_pano: bool | None = None


class Option(BaseModel):
    id: str
    value: Any
    label: I18n


class Exercise(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: str
    schema_version: str
    type: ExerciseType
    skill_category: str
    difficulty: int = Field(ge=1, le=5)
    level: Level
    country_code: str | None = None
    location_id: str | None = None
    prompt: I18n
    media: Media | None = None
    answer_format: Literal["single_choice", "map_point"]
    options: list[Option] | None = None
    correct_option_id: str | None = None
    distractor_option_ids: list[str] | None = None
    correct_answer: dict
    explanation: I18n
    tips: list[dict] | None = None
    sources: list[SourceRef]
    image_license: str | None = None
    qa_status: QaStatus
    evidence: dict | None = None
    tags: list[str] = []


class Page(BaseModel):
    total: int
    limit: int
    offset: int
    items: list[Any]


class FeatureOut(BaseModel):
    id: int
    location_id: str
    feature_type: str
    value: str
    confidence: float
    kind: str
    method: str
    evidence: dict
    review_status: str


class LocationOut(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: str
    source: str
    source_image_id: str
    source_url: str | None
    image_url: str | None
    license: str
    attribution: str | None
    lat: float | None
    lon: float | None
    country_code: str | None
    country_confidence: float | None
    region_name: str | None
    landscape: str | None
    difficulty: int | None
    quality_score: float | None
    status: str
    features: list[FeatureOut] | None = None


class TrainingRequest(BaseModel):
    country: str | None = Field(None, description="ISO 3166-1 alpha-2")
    skill_category: str | None = None
    difficulty: int | None = Field(None, ge=1, le=5)
    level: Level | None = None
    types: list[ExerciseType] | None = None
    count: int = Field(10, ge=1, le=50)
    seed: int | None = None
    include_unreviewed: bool = False


class TrainingResponse(BaseModel):
    count: int
    filters: dict
    exercises: list[Exercise]


class ReviewAction(BaseModel):
    action: Literal["approve", "reject", "confirm", "needs_review"]
    note: str | None = None
    actor: str = "admin"


class ExercisePatch(BaseModel):
    prompt: I18n | None = None
    explanation: I18n | None = None
    options: list[Option] | None = None
    correct_option_id: str | None = None
    difficulty: int | None = Field(None, ge=1, le=5)
    tips: list[dict] | None = None
    note: str | None = None


class LocationPatch(BaseModel):
    country_code: str | None = None
    region_name: str | None = None
    landscape: str | None = None
    difficulty: int | None = Field(None, ge=1, le=5)
    status: Literal["candidate", "auto_checked", "approved", "rejected"] | None = None


class BulkImport(BaseModel):
    kind: Literal["exercises", "locations"]
    items: list[dict]
