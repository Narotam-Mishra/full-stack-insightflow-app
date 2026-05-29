from fastapi import APIRouter, HTTPException, status

from app.models.schemas import (
    ClarificationResponse,
    ErrorResponse,
    PromptRequest,
    SuccessResponse,
)
from app.services.insight_service import (
    process_prompt,
    validate_language,
    validate_prompt_present,
)

router = APIRouter(prefix="/api", tags=["insights"])


@router.post(
    "/insights",
    response_model=SuccessResponse | ClarificationResponse,
    responses={
        400: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def submit_prompt(payload: PromptRequest):
    if not validate_prompt_present(payload.prompt):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": "MISSING_PROMPT",
                "message": "Prompt is required and cannot be empty.",
            },
        )

    if not validate_language(payload.targetLanguage):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": "INVALID_LANGUAGE",
                "message": "Target language is not supported.",
            },
        )

    result = process_prompt(payload)

    if isinstance(result, ClarificationResponse):
        return result

    return result


@router.get("/languages")
def get_supported_languages():
    return {"languages": ["en", "es", "fr", "de"]}
