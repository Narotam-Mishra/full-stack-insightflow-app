from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class PromptRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    targetLanguage: str
    contextId: Optional[UUID] = None
    page: int = Field(default=1, ge=1)


class InsightItem(BaseModel):
    id: str
    title: str
    content: str
    category: str
    relevanceScore: float
    language: str


class PaginationMeta(BaseModel):
    page: int
    pageSize: int
    totalItems: int
    totalPages: int
    hasMore: bool


class SuccessResponse(BaseModel):
    status: Literal["SUCCESS"] = "SUCCESS"
    contextId: UUID
    message: str
    insights: list[InsightItem]
    pagination: PaginationMeta


class ClarificationResponse(BaseModel):
    status: Literal["NEEDS_CLARIFICATION"] = "NEEDS_CLARIFICATION"
    message: str


class ErrorResponse(BaseModel):
    error: str
    message: str
