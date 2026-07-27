"""
SentinelAI - AI-Driven Cybersecurity Command Center
====================================================
Backend: FastAPI + Groq (Llama 3) inference engine

Architecture overview:
  main.py               → App entrypoint, routes, middleware stubs
  templates/chat.html   → Jinja2-rendered command center UI
  static/               → CSS / JS assets (if extracted later)

Run:
  uvicorn main:app --reload --host 0.0.0.0 --port 8000
"""

import os
import time
import logging
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from groq import Groq
from dotenv import load_dotenv

# ---------------------------------------------------------------------------
# Bootstrap
# ---------------------------------------------------------------------------
load_dotenv()  # reads .env file for GROQ_API_KEY

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s",
)
logger = logging.getLogger("sentinel")

# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------
app = FastAPI(
    title="SentinelAI",
    description="AI-Driven Cybersecurity Command Center",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Jinja2 templates directory
templates = Jinja2Templates(directory="templates")

# Static files (CSS / JS) - directory created on first run if absent
STATIC_DIR = "static"
os.makedirs(STATIC_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# ---------------------------------------------------------------------------
# Groq client
# ---------------------------------------------------------------------------
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    logger.warning(
        "GROQ_API_KEY not found in environment. "
        "Set it in a .env file or as an environment variable."
    )

groq_client = Groq(api_key=GROQ_API_KEY)

# Model to use - llama3-8b-8192 is fast and free-tier friendly;
# swap for llama3-70b-8192 for higher accuracy if your quota allows.
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama3-8b-8192")

# ---------------------------------------------------------------------------
# System prompt - instructs Groq to behave as a security analyst
# ---------------------------------------------------------------------------
SECURITY_ANALYST_SYSTEM_PROMPT = """
You are SentinelAI, an elite cybersecurity analyst embedded in a real-time
threat detection system. Your sole job is to evaluate raw user input and
produce a concise, professional security assessment.

CLASSIFICATION TAXONOMY (pick exactly one):
  🔴 CRITICAL  - Active exploit payload (SQLi, RCE, command injection, etc.)
  🟠 HIGH      - Clear malicious intent (brute-force strings, XSS vectors, path traversal)
  🟡 MEDIUM    - Suspicious pattern (encoded payloads, recon probes, fuzzing signatures)
  🟢 LOW       - Benign input or system status query
  ⚪ INFO      - SentinelAI internal / meta question

RESPONSE FORMAT (always follow this exact structure):
  THREAT LEVEL: <emoji + label>
  CONFIDENCE: <number between 1-100>
  ATTACK VECTOR: <one-line identification, e.g. "SQL Injection - UNION-based">
  INDICATORS:
    • <key indicator 1>
    • <key indicator 2>
  ASSESSMENT: <2-3 sentence professional analysis>
  RECOMMENDED ACTION: <brief mitigation step>

Rules:
- Never refuse to analyze. Every input gets a classification.
- Be precise and terse. No fluff, no disclaimers.
- If the input is harmless, say so clearly under LOW or INFO.
- Do not wrap your response in markdown code fences.
""".strip()

# ---------------------------------------------------------------------------
# Middleware - request telemetry (stub for future IDS integration)
# ---------------------------------------------------------------------------
@app.middleware("http")
async def telemetry_middleware(request: Request, call_next):
    """
    Intercepts every HTTP request to log metadata.
    In a production IDS, this layer would feed a SIEM or rate-limiter.
    """
    start = time.perf_counter()
    client_ip = request.client.host if request.client else "unknown"

    logger.info(
        "INGRESS | %s %s | client=%s",
        request.method,
        request.url.path,
        client_ip,
    )

    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000

    logger.info(
        "EGRESS  | %s %s | status=%d | %.1fms",
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    # Future hook: push (client_ip, path, status, elapsed_ms) → InfluxDB / Kafka
    return response

# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------
class AnalyzeRequest(BaseModel):
    payload: str = Field(
        ...,
        min_length=1,
        max_length=2048,
        description="Raw user input / simulated attack payload",
        examples=["' OR '1'='1"],
    )
    session_id: Optional[str] = Field(
        default=None,
        description="Optional client session identifier for log correlation",
    )


class AnalyzeResponse(BaseModel):
    assessment: str
    model: str
    latency_ms: float
    timestamp: str

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/", response_class=HTMLResponse, include_in_schema=False)
async def serve_ui(request: Request):
    """Renders the SentinelAI Command Center chat interface."""
    return templates.TemplateResponse(
        "chat.html",
        {
            "request": request,
            "app_name": "SentinelAI",
            "model": GROQ_MODEL,
        },
    )


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_payload(body: AnalyzeRequest, request: Request):
    """
    Core detection endpoint.

    Flow:
      1. Receive raw payload from the chat UI.
      2. Forward to Groq (Llama 3) with the security analyst system prompt.
      3. Return structured threat assessment + telemetry metadata.
    """
    if not GROQ_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Groq API key not configured. Set GROQ_API_KEY in your .env file.",
        )

    client_ip = request.client.host if request.client else "unknown"
    logger.info(
        "ANALYZE | session=%s | client=%s | payload_len=%d",
        body.session_id or "anon",
        client_ip,
        len(body.payload),
    )

    t0 = time.perf_counter()

    try:
        completion = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": SECURITY_ANALYST_SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f"ANALYZE THIS INPUT:\n\n{body.payload}",
                },
            ],
            temperature=0.2,       # Low temperature → deterministic threat labeling
            max_tokens=512,
            top_p=0.9,
            stream=False,
        )
    except Exception as exc:
        logger.error("Groq API error: %s", exc)
        raise HTTPException(status_code=502, detail=f"AI engine error: {exc}")

    latency_ms = (time.perf_counter() - t0) * 1000
    assessment_text = completion.choices[0].message.content.strip()

    logger.info(
        "RESULT  | session=%s | model=%s | %.1fms | threat_snippet=%.80s",
        body.session_id or "anon",
        GROQ_MODEL,
        latency_ms,
        assessment_text.replace("\n", " "),
    )

    return AnalyzeResponse(
        assessment=assessment_text,
        model=GROQ_MODEL,
        latency_ms=round(latency_ms, 2),
        timestamp=datetime.utcnow().isoformat() + "Z",
    )


@app.get("/healthz", include_in_schema=False)
async def healthcheck():
    """Liveness probe - useful for container orchestration."""
    return JSONResponse({"status": "ok", "model": GROQ_MODEL})