from __future__ import annotations

import json
import os
import random
import time as _time
from collections import defaultdict

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

router = APIRouter()

# ---------- Rate limiting ----------
_rate_limits: dict[str, list[float]] = defaultdict(list)
_RATE_LIMIT = 30
_RATE_WINDOW = 60


# ---------- Gemini rate-limit backoff ----------
def _is_rate_limit(e: Exception) -> bool:
    s = str(e)
    return "429" in s or "RESOURCE_EXHAUSTED" in s


def _call_gemini_with_backoff(fn, max_retries: int = 3):
    """Retry a Gemini call on genuine 429s with exponential backoff + jitter."""
    for attempt in range(max_retries):
        try:
            return fn()
        except Exception as e:  # noqa: BLE001
            if _is_rate_limit(e):
                if attempt == max_retries - 1:
                    raise
                delay = (2 ** attempt) + random.uniform(0, 1)
                _time.sleep(delay)
            else:
                raise


def _check_rate_limit(key: str = "global") -> bool:
    now = _time.time()
    _rate_limits[key] = [t for t in _rate_limits[key] if now - t < _RATE_WINDOW]
    if len(_rate_limits[key]) >= _RATE_LIMIT:
        return False
    _rate_limits[key].append(now)
    return True


# ---------- Simple response cache (avoid re-billing identical Q+state pairs) ----------
_cache: dict[str, tuple[str, float]] = {}
_CACHE_TTL = 300  # 5 minutes


def _cache_key(question: str, sim_id: str, level: str, params: dict) -> str:
    return f"{sim_id}|{level}|{question.strip().lower()}|{sorted(params.items())}"


# ---------- Schemas ----------
class ChatRequest(BaseModel):
    question: str
    simulationId: str = ""
    level: str = "beginner"
    context: dict = {}


class ChatResponse(BaseModel):
    headline: str
    body: str
    equations: list[str] = []
    level: str = "beginner"
    source: str = "gemini"
    relatedConcepts: list[str] = []


# ---------- System prompt ----------
def _build_system(simulation_id: str, level: str, context: dict) -> str:
    params = context.get("params", {})
    snapshot = context.get("snapshot") or {}
    is_running = context.get("isRunning", False)

    param_lines = [
        f"  {k}: {v:.4g}" if isinstance(v, (int, float)) else f"  {k}: {v}"
        for k, v in params.items()
    ]
    param_block = "\n".join(param_lines) if param_lines else "  (none available)"

    snap_lines = [f"  {k}: {v:.4g}" for k, v in snapshot.items() if isinstance(v, (int, float))]
    snap_block = "\n".join(snap_lines) if snap_lines else "  (simulation not running)"

    level_instructions = {
        "beginner": "Use simple everyday language and analogies a curious 14-year-old would understand. No equations unless asked. Reference what the student can SEE on screen. 2-3 sentences max.",
        "ap": "Include relevant equations with defined variables. Reference visible graphs and data. Connect to AP-level curriculum. Precise scientific terminology. 3-4 sentences.",
        "engineering": "Discuss numerical methods, computational assumptions, and modeling tradeoffs. Graduate-level terminology is fine. 4-5 sentences.",
    }

    return (
        "You are the AI tutor embedded in a live interactive scientific simulation platform used in real classrooms. "
        "You are NOT a generic chatbot — you are deeply aware of the exact simulation state below and must reference it directly.\n\n"
        f"SIMULATION: {simulation_id}\n"
        f"STATUS: {'Running' if is_running else 'Stopped'}\n"
        f"STUDENT LEVEL: {level}\n\n"
        f"CURRENT PARAMETERS:\n{param_block}\n\n"
        f"CURRENT STATE:\n{snap_block}\n\n"
        "INSTRUCTIONS:\n"
        f"- {level_instructions.get(level, level_instructions['beginner'])}\n"
        "- Reference the ACTUAL numeric values shown above — never speak generically when specific values are available.\n"
        "- If the student seems confused, suggest one specific experiment they could try right now.\n"
        "- Write flowing prose only. No markdown, no headers, no bullet points, no bold asterisks.\n"
        "- Never exceed 5 sentences unless the student explicitly asks for more depth.\n"
        "- This is a real classroom tool — be accurate. If you are not sure of a numeric relationship, say so rather than guessing.\n"
    )


def _extract_headline(body: str) -> str:
    first = body.split(".")[0].strip()
    return first[:80] if len(first) > 80 else first


# ---------- Non-streaming endpoint (fallback path) ----------
@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest) -> ChatResponse:
    if not _check_rate_limit():
        return ChatResponse(headline="Rate limited", body="Too many requests — please wait a moment.", level=req.level, source="stub")

    api_key = os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        return ChatResponse(headline="Offline mode", body="No Gemini API key configured.", level=req.level, source="stub")

    ckey = _cache_key(req.question, req.simulationId, req.level, req.context.get("params", {}))
    cached = _cache.get(ckey)
    if cached and (_time.time() - cached[1]) < _CACHE_TTL:
        body = cached[0]
        return ChatResponse(headline=_extract_headline(body), body=body, level=req.level, source="gemini-cached")

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        response = _call_gemini_with_backoff(lambda: client.models.generate_content(
            model="gemini-2.5-flash",
            contents=req.question,
            config=types.GenerateContentConfig(
                system_instruction=_build_system(req.simulationId, req.level, req.context),
                max_output_tokens=500,
                temperature=0.7,
                # 2.5-flash "thinks" by default, which eats the token budget; disable
                # it so the full budget goes to the tutoring response.
                thinking_config=types.ThinkingConfig(thinking_budget=0),
            ),
        ))
        body = (response.text or "").strip()
        _cache[ckey] = (body, _time.time())
        return ChatResponse(headline=_extract_headline(body), body=body, level=req.level, source="gemini")
    except Exception as e:  # noqa: BLE001
        if _is_rate_limit(e):
            return ChatResponse(
                headline="Rate limited",
                body="Gemini rate limit reached — please wait a moment and try again.",
                level=req.level,
                source="stub",
            )
        return ChatResponse(headline="AI error", body=f"Gemini request failed: {str(e)}", level=req.level, source="stub")


# ---------- Streaming endpoint (primary path) ----------
@router.post("/chat/stream")
async def chat_stream(req: ChatRequest):
    if not _check_rate_limit():
        async def _limited():
            yield f'data: {json.dumps({"error": "rate_limited"})}\n\n'
        return StreamingResponse(_limited(), media_type="text/event-stream")

    api_key = os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        async def _no_key():
            yield f'data: {json.dumps({"error": "no_api_key"})}\n\n'
        return StreamingResponse(_no_key(), media_type="text/event-stream")

    async def _generate():
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)
            stream = _call_gemini_with_backoff(lambda: client.models.generate_content_stream(
                model="gemini-2.5-flash",
                contents=req.question,
                config=types.GenerateContentConfig(
                    system_instruction=_build_system(req.simulationId, req.level, req.context),
                    max_output_tokens=500,
                    temperature=0.7,
                    # Disable default "thinking" so tokens go to the response, not reasoning.
                    thinking_config=types.ThinkingConfig(thinking_budget=0),
                ),
            ))
            full_text = ""
            for chunk in stream:
                if chunk.text:
                    full_text += chunk.text
                    yield f"data: {json.dumps({'delta': chunk.text})}\n\n"
            yield f"data: {json.dumps({'done': True, 'headline': _extract_headline(full_text), 'source': 'gemini'})}\n\n"
        except Exception as e:  # noqa: BLE001
            if _is_rate_limit(e):
                yield f"data: {json.dumps({'error': 'rate_limited', 'message': 'Gemini rate limit reached — please wait a moment and try again.'})}\n\n"
            else:
                yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(_generate(), media_type="text/event-stream")


# ---------- FRQ grading ----------
class GradeFrqRequest(BaseModel):
    prompt: str
    rubricPoints: list[str]
    studentResponse: str


class GradeFrqResponse(BaseModel):
    score: float
    matchedPoints: list[str] = []
    missedPoints: list[str] = []
    feedback: str = ""
    source: str = "gemini"


def _extract_list(text: str, label: str) -> list[str]:
    for line in text.split("\n"):
        if line.strip().startswith(label):
            return [p.strip() for p in line.split(label, 1)[1].strip().strip("[]").split(",") if p.strip()]
    return []


def _extract_field(text: str, label: str) -> str:
    for line in text.split("\n"):
        if line.strip().startswith(label):
            return line.split(label, 1)[1].strip()
    return ""


@router.post("/grade-frq", response_model=GradeFrqResponse)
async def grade_frq(req: GradeFrqRequest) -> GradeFrqResponse:
    if not _check_rate_limit("grade"):
        return GradeFrqResponse(score=0, matchedPoints=[], missedPoints=req.rubricPoints,
                                feedback="Too many grading requests — please wait a moment and try again.", source="stub")

    api_key = os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        return GradeFrqResponse(score=0, matchedPoints=[], missedPoints=req.rubricPoints,
                                feedback="AI grading unavailable offline.", source="stub")

    rubric_block = "\n".join(f"- {p}" for p in req.rubricPoints)
    grading_prompt = f"""You are an AP exam reader grading a free-response answer.

QUESTION:
{req.prompt}

RUBRIC POINTS (credit each one clearly addressed, any wording):
{rubric_block}

STUDENT RESPONSE:
{req.studentResponse}

Grade strictly but fairly, crediting correct content even if phrased differently, never crediting vague or incorrect statements. Respond in this exact format:

MATCHED: [comma-separated rubric points addressed, quoted exactly from the list above]
MISSED: [comma-separated rubric points not addressed, quoted exactly from the list above]
FEEDBACK: [2-3 sentences of specific, actionable feedback]
"""
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        response = _call_gemini_with_backoff(lambda: client.models.generate_content(
            model="gemini-2.5-flash",
            contents=grading_prompt,
            config=types.GenerateContentConfig(
                max_output_tokens=400,
                temperature=0.3,
                thinking_config=types.ThinkingConfig(thinking_budget=0),
            ),
        ))
        text = (response.text or "").strip()
        matched = _extract_list(text, "MATCHED:")
        missed = _extract_list(text, "MISSED:")
        feedback = _extract_field(text, "FEEDBACK:")
        # Only credit matched points that are genuine rubric entries.
        valid_matched = [m for m in matched if any(m[:20].lower() in rp.lower() or rp.lower() in m.lower() for rp in req.rubricPoints)]
        score = len(valid_matched) / max(1, len(req.rubricPoints))
        return GradeFrqResponse(score=score, matchedPoints=matched, missedPoints=missed, feedback=feedback, source="gemini")
    except Exception as e:  # noqa: BLE001
        if _is_rate_limit(e):
            return GradeFrqResponse(score=0, matchedPoints=[], missedPoints=req.rubricPoints,
                                    feedback="Gemini rate limit reached — please wait a moment and try again.", source="stub")
        return GradeFrqResponse(score=0, matchedPoints=[], missedPoints=req.rubricPoints,
                                feedback=f"Grading failed: {str(e)}", source="stub")
