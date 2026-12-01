"""Request and response shapes. FastAPI uses these to check incoming JSON
and to describe the API on the /docs page."""

from typing import Optional

from pydantic import BaseModel, Field, field_validator


def _clean_title(value: str) -> str:
    value = value.strip()
    if not value:
        raise ValueError("Title must not be empty")
    return value


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, value: str) -> str:
        return _clean_title(value)


class TaskUpdate(BaseModel):
    # Both fields are optional: send only what you want to change.
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    done: Optional[bool] = None

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, value: Optional[str]) -> Optional[str]:
        return None if value is None else _clean_title(value)


class Task(BaseModel):
    id: str
    title: str
    done: bool
    createdAt: int  # camelCase to match the TypeScript Task type
