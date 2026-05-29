import json
import math
from pathlib import Path
from uuid import uuid4

from app.config import MIN_PROMPT_LENGTH, PAGE_SIZE, SUPPORTED_LANGUAGES
from app.models.schemas import (
    ClarificationResponse,
    InsightItem,
    PaginationMeta,
    PromptRequest,
    SuccessResponse,
)

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "insights_pool.json"

# In-memory session store keyed by contextId
_sessions: dict[str, dict] = {}


def _load_insight_pool() -> list[dict]:
    with DATA_PATH.open(encoding="utf-8") as file:
        return json.load(file)


def _is_vague_prompt(prompt: str) -> bool:
    normalized = prompt.strip().lower()
    vague_terms = {"help", "hi", "hello", "test", "???", "what", "why", "how"}
    if len(normalized) < MIN_PROMPT_LENGTH:
        return True
    if normalized in vague_terms:
        return True
    if len(normalized.split()) <= 1 and len(normalized) < 8:
        return True
    return False


def _generate_insights(prompt: str, language: str) -> list[InsightItem]:
    pool = _load_insight_pool()
    prompt_hint = prompt.strip()[:48]
    insights: list[InsightItem] = []

    for index, item in enumerate(pool):
        insights.append(
            InsightItem(
                id=f"insight-{index + 1}",
                title=item["title"],
                content=f"{item['content']} (Context: {prompt_hint})",
                category=item["category"],
                relevanceScore=item["relevanceScore"],
                language=language,
            )
        )

    return insights


def _paginate(items: list[InsightItem], page: int) -> tuple[list[InsightItem], PaginationMeta]:
    total_items = len(items)
    total_pages = max(1, math.ceil(total_items / PAGE_SIZE))
    safe_page = min(page, total_pages)
    start = (safe_page - 1) * PAGE_SIZE
    end = start + PAGE_SIZE
    page_items = items[start:end]

    return page_items, PaginationMeta(
        page=safe_page,
        pageSize=PAGE_SIZE,
        totalItems=total_items,
        totalPages=total_pages,
        hasMore=safe_page < total_pages,
    )


def process_prompt(request: PromptRequest) -> SuccessResponse | ClarificationResponse:
    prompt = request.prompt.strip()

    if _is_vague_prompt(prompt):
        return ClarificationResponse(
            message="Please provide more details about what insights you need."
        )

    context_id = request.contextId or uuid4()
    context_key = str(context_id)

    if context_key not in _sessions or request.page == 1:
        _sessions[context_key] = {
            "prompt": prompt,
            "language": request.targetLanguage,
            "insights": _generate_insights(prompt, request.targetLanguage),
        }

    session = _sessions[context_key]
    page_items, pagination = _paginate(session["insights"], request.page)

    return SuccessResponse(
        contextId=context_id,
        message="Insights generated successfully.",
        insights=page_items,
        pagination=pagination,
    )


def validate_language(language: str) -> bool:
    return language in SUPPORTED_LANGUAGES


def validate_prompt_present(prompt: str | None) -> bool:
    return prompt is not None and prompt.strip() != ""
