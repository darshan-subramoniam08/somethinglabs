from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class ExplainRequest(BaseModel):
    phenomenon: str
    simulation_id: str
    level: str
    context: dict


class ExplainResponse(BaseModel):
    headline: str
    body: str
    level: str
    related_concepts: list[str] = []


@router.post("/explain", response_model=ExplainResponse)
async def explain(req: ExplainRequest) -> ExplainResponse:
    """AI explanation endpoint — stub, will connect to Claude API."""
    return ExplainResponse(
        headline=f"What is {req.phenomenon}?",
        body="[AI endpoint stub] Connect ANTHROPIC_API_KEY and implement ClaudeAIService to enable dynamic explanations.",
        level=req.level,
        related_concepts=[],
    )
