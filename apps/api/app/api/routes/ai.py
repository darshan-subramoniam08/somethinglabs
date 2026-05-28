from __future__ import annotations

import json
import os
from typing import AsyncIterator

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

router = APIRouter()


# ── Request / Response models ──────────────────────────────────────────────────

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


class ChatRequest(BaseModel):
    question: str
    simulation_id: str
    level: str        # beginner | ap | engineering | research
    context: dict


class ChatResponse(BaseModel):
    headline: str
    body: str
    equations: list[str] = []
    deep_dive: str | None = None
    level: str
    source: str       # "claude" | "stub"


# ── Legacy explain endpoint ────────────────────────────────────────────────────

@router.post("/explain", response_model=ExplainResponse)
async def explain(req: ExplainRequest) -> ExplainResponse:
    return ExplainResponse(
        headline=f"What is {req.phenomenon}?",
        body="[AI endpoint stub] Set ANTHROPIC_API_KEY to enable dynamic explanations.",
        level=req.level,
        related_concepts=[],
    )


# ── Chat endpoint with SSE streaming ──────────────────────────────────────────

_LEVEL_HINTS: dict[str, str] = {
    "beginner":    "Use simple language and everyday analogies. Avoid complex equations. 2-3 sentences.",
    "ap":          "Include key equations and intermediate physics. 3-4 sentences.",
    "engineering": "Provide full mathematical treatment with numerical context. 4-5 sentences.",
    "research":    "Graduate-level formulations and theoretical depth. 4-5 sentences.",
}


def _build_system(simulation_id: str, level: str, context: dict) -> str:
    hint = _LEVEL_HINTS.get(level, _LEVEL_HINTS["beginner"])
    ctx_summary = json.dumps(
        {k: v for k, v in context.items() if k in ("params", "isRunning", "mode")},
        default=str,
    )
    return (
        f'You are an AI tutor for SomethingLabs, an interactive scientific simulation platform.\n'
        f'Current simulation: "{simulation_id}" | Level: "{level}"\n'
        f'State: {ctx_summary}\n\n'
        f'Instructions: {hint} Do not use markdown. Write flowing prose only.'
    )


async def _claude_stream(req: ChatRequest) -> AsyncIterator[str]:
    """Yields SSE-formatted text events from Claude streaming API."""
    try:
        import anthropic  # only imported when key is configured
    except ImportError:
        yield f'data: {json.dumps({"t": "error", "v": "anthropic package not installed"})}\n\n'
        return

    client = anthropic.AsyncAnthropic()
    system = _build_system(req.simulation_id, req.level, req.context)
    accumulated: list[str] = []

    try:
        async with client.messages.stream(
            model="claude-haiku-4-5-20251001",
            max_tokens=350,
            system=system,
            messages=[{"role": "user", "content": req.question}],
        ) as stream:
            async for text in stream.text_stream:
                accumulated.append(text)
                yield f'data: {json.dumps({"t": "chunk", "v": text})}\n\n'

        full = "".join(accumulated).strip()
        dot = full.find(". ")
        headline = full[: dot + 1] if dot > 0 else full[:100]
        yield f'data: {json.dumps({"t": "done", "headline": headline, "body": full, "equations": []})}\n\n'

    except Exception as exc:  # noqa: BLE001
        yield f'data: {json.dumps({"t": "error", "v": str(exc)})}\n\n'


@router.post("/chat")
async def chat(req: ChatRequest) -> StreamingResponse | ChatResponse:
    api_key = os.getenv("ANTHROPIC_API_KEY", "").strip()

    if not api_key:
        return ChatResponse(
            headline="SmartStub active",
            body="No ANTHROPIC_API_KEY found on the server. The frontend SmartStubAIService handles explanations.",
            equations=[],
            level=req.level,
            source="stub",
        )

    return StreamingResponse(
        _claude_stream(req),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "X-AI-Source": "claude",
        },
    )
