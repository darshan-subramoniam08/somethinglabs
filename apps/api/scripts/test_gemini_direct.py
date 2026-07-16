"""Direct Gemini smoke test — bypasses the FastAPI app entirely.

Isolates whether the problem is Gemini/quota vs. our own request handling.
Uses the `google-genai` SDK (the app's SDK; the deprecated `google.generativeai`
package was removed during the earlier migration).
Run: apps/api/.venv/bin/python apps/api/scripts/test_gemini_direct.py
"""
from dotenv import load_dotenv
load_dotenv()

import os

key = os.getenv("GEMINI_API_KEY", "")
print(f"GEMINI_API_KEY present: {bool(key)} | length: {len(key)}")
if not key:
    print("No key — cannot test.")
    raise SystemExit(1)

try:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=key)
    resp = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Say hello in one sentence.",
        config=types.GenerateContentConfig(
            max_output_tokens=100,
            temperature=0.7,
            thinking_config=types.ThinkingConfig(thinking_budget=0),
        ),
    )
    print("SUCCESS — response text:")
    print(repr((resp.text or "").strip()))
except Exception as e:  # noqa: BLE001
    print("FAILURE — exception type:", type(e).__name__)
    print("FAILURE — exception message:", str(e))
