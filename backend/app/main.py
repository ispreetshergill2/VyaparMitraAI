import os
import logging
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from google.auth.transport.requests import Request
from google.oauth2 import id_token

from app.services.ai_provider import generate_ai_response, transcribe_audio

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="MarketMate AI API",
    description="AI-powered marketing platform for small businesses",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()
google_request = Request()


# Verify Firebase ID tokens.
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    project_id = os.getenv("FIREBASE_PROJECT_ID")

    if not project_id:
        raise HTTPException(
            status_code=503,
            detail="Firebase authentication is not configured."
        )

    try:
        return id_token.verify_firebase_token(
            credentials.credentials,
            google_request,
            audience=project_id
        )
    
    except Exception as exc:
        logger.exception(
            "Firebase token verification failed: %s",
            type(exc).__name__
        )
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired Firebase authentication token."
        )


# Shared business context.
class BusinessContext(BaseModel):
    business_profile: dict[str, Any] = Field(default_factory=dict)
    products: list[dict[str, Any]] = Field(default_factory=list)


# Copilot request.
class CopilotRequest(BusinessContext):
    message: str = Field(min_length=2, max_length=5000)


# Content Studio request.
class ContentRequest(BusinessContext):
    product_id: str | None = None
    platform: str = Field(default="Instagram", max_length=50)
    content_type: str = Field(default="Promotional Post", max_length=80)
    language: str = Field(default="English", max_length=40)
    tone: str = Field(default="Professional", max_length=50)
    objective: str = Field(default="", max_length=1000)


def prepare_business_context(context: BusinessContext) -> str:
    return (
        "\nBUSINESS PROFILE:\n"
        + str(context.business_profile)
        + "\nBUSINESS PRODUCTS AND SERVICES:\n"
        + str(context.products)
    )


@app.get("/")
async def root():
    return {"message": "Welcome to MarketMate AI"}


@app.get("/api/health")
async def health_check():
    return {
        "status": "UP",
        "application": "MarketMate AI API",
        "message": "Backend is running successfully"
    }


# AI Copilot: business strategy and marketing assistance.
@app.post("/api/ai/copilot")
async def ai_copilot(
    request: CopilotRequest,
    current_user: dict = Depends(get_current_user)
):
    context = prepare_business_context(request)

    prompt = f"""
You are MarketMate AI Copilot, an expert small-business marketing
strategist.

Help the business owner with practical, specific and actionable advice.

IMPORTANT RULES:
- Use the supplied business profile and products as context.
- Never invent sales, revenue, conversion rates or campaign performance.
- Never claim to have verified competitor data or live market trends
  unless such evidence is explicitly supplied.
- Clearly label assumptions and estimates.
- If information is missing, explain what is needed.
- Prefer clear steps, examples and measurable recommendations.

{context}

BUSINESS OWNER'S REQUEST:
{request.message}
"""

    try:
        result = await generate_ai_response(prompt)
        return {
            "success": True,
            "reply": result["reply"],
            "provider": result["provider"],
        }
    except RuntimeError:
        raise HTTPException(
            status_code=503,
            detail="All AI providers are currently unavailable."
        )
    except Exception:
        logger.exception("Copilot request failed")
        raise HTTPException(
            status_code=502,
            detail="Unable to generate Copilot response."
        )




# Voice transcription: convert recorded audio into text using Gemini.
@app.post("/api/ai/transcribe")
async def ai_transcribe_voice(
    audio: UploadFile = File(...),
    language: str = Form(default="en"),
    current_user: dict = Depends(get_current_user),
):
    allowed_types = {
        "audio/webm",
        "audio/ogg",
        "audio/wav",
        "audio/x-wav",
        "audio/mpeg",
        "audio/mp4",
        "audio/aac",
        "audio/flac",
        "video/webm",
    }

    mime_type = (audio.content_type or "").split(";")[0].strip().lower()
    if mime_type not in allowed_types:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported audio format: {mime_type or 'unknown'}",
        )

    audio_bytes = await audio.read(15 * 1024 * 1024 + 1)
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="The audio recording is empty.")

    if len(audio_bytes) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Recording is too large. Keep it under 15 MB.")

    try:
        transcript = await transcribe_audio(audio_bytes, mime_type, language)
        return {"success": True, "transcript": transcript}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception:
        logger.exception("Voice transcription failed")
        raise HTTPException(
            status_code=502,
            detail="Unable to transcribe this recording. Please try again.",
        )
    finally:
        await audio.close()


# AI Content Studio: multilingual marketing content generation.
@app.post("/api/ai/content")
async def ai_content_studio(
    request: ContentRequest,
    current_user: dict = Depends(get_current_user)
):
    selected_product = next(
        (
            product for product in request.products
            if request.product_id
            and str(product.get("id")) == request.product_id
        ),
        None
    )

    if request.product_id and not selected_product:
        raise HTTPException(
            status_code=404,
            detail="Selected product was not found in the supplied business data."
        )

    context = prepare_business_context(request)

    prompt = f"""
You are MarketMate AI Content Studio, a professional multilingual
digital marketing content creator.

Create an original, ready-to-use marketing campaign.

BUSINESS CONTEXT:
{context}

SELECTED PRODUCT OR SERVICE:
{selected_product if selected_product else "No specific product selected"}

CAMPAIGN SETTINGS:
Platform: {request.platform}
Content type: {request.content_type}
Language: {request.language}
Tone: {request.tone}
Campaign objective: {request.objective or "Increase awareness and engagement"}

REQUIREMENTS:
1. Write natural, engaging content in the requested language.
2. Include a strong opening hook.
3. Create a platform-appropriate caption.
4. Include a clear call to action.
5. Suggest relevant hashtags.
6. Include a short WhatsApp-ready promotional message.
7. Do not invent product specifications, discounts, prices or guarantees.
8. If an offer is not provided, do not fabricate one.

Use these headings in your response:

CAMPAIGN CONCEPT
CAPTION
CALL TO ACTION
HASHTAGS
WHATSAPP PROMOTION
"""

    try:
        result = await generate_ai_response(prompt)
        return {
            "success": True,
            "content": result["reply"],
            "provider": result["provider"],
        }
    except RuntimeError:
        raise HTTPException(
            status_code=503,
            detail="All AI providers are currently unavailable."
        )
    except Exception:
        logger.exception("Content Studio request failed")
        raise HTTPException(
            status_code=502,
            detail="Unable to generate marketing content."
        )


class IntelligenceRequest(BaseModel):
    mode: str = Field(pattern="^(market|action-plan)$")
    business_profile: dict[str, Any] = Field(default_factory=dict)
    products: list[dict[str, Any]] = Field(default_factory=list)
    customers: list[dict[str, Any]] = Field(default_factory=list)
    purchases: list[dict[str, Any]] = Field(default_factory=list)
    question: str = Field(default="", max_length=2000)
    language: str = Field(default="en", pattern="^(en|hi|kn|bn|pa)$")


@app.post("/api/ai/intelligence")
async def business_intelligence(
    request: IntelligenceRequest,
    current_user: dict = Depends(get_current_user),
):
    # The authenticated frontend supplies only the current owner's
    # business data. Never treat missing metrics as zero or invent them.
    context = {
        "business_profile": request.business_profile,
        "products": request.products,
        "customers": request.customers,
        "purchases": request.purchases,
    }

    language_names = {
        "en": "English",
        "hi": "Hindi",
        "kn": "Kannada",
        "bn": "Bengali",
        "pa": "Punjabi",
    }
    response_language = language_names[request.language]
    language_instruction = (
        f"Write the entire response in {response_language}. "
        "Keep URLs, source links, and proper brand or product names unchanged. "
        "Do not switch languages unless explicitly quoting a source."
    )

    if request.mode == "market":
        prompt = f"""
You are MarketMate AI Market Radar for small businesses.

Research current market conditions using live web search.
Use recent and relevant sources. Clearly distinguish verified findings,
source dates, and your own interpretation.

BUSINESS CONTEXT:
{context}

OWNER'S RESEARCH QUESTION:
{request.question or "Identify relevant market trends, customer preferences, competitor positioning and opportunities for this business."}

Rules:
- Use web research, not invented competitor or market statistics.
- Include geography and industry relevance where evidence supports it.
- Mention when a source is old, uncertain, or not directly comparable.
- Do not present the supplied business data as external market research.
- Give practical implications for this business.
- Cite source names or URLs in your answer when available.
"""
    else:
        prompt = f"""
You are ProfitAI Intelligence, a practical small-business analyst.

Create a prioritized action plan using the actual business data below.

BUSINESS DATA:
{context}

OWNER'S QUESTION:
{request.question or "What should I improve next to increase profitability and customer retention?"}

Rules:
- Base business claims only on supplied data.
- Do not invent revenue, product costs, sales volumes, customer acquisition,
  conversion rates, or historical trends.
- Clearly state when data is insufficient.
- Separate observed facts from recommendations and assumptions.
- Give 3 to 5 prioritized actions. For each action include:
  why it matters, a concrete next step, and a measurable metric to track.
- Do not claim that a recommendation guarantees profit.
"""

    try:
        if request.mode == "market":
            from app.services.ai_provider import generate_openrouter_market_response
            result = await generate_openrouter_market_response(prompt)
            return {
                "success": True,
                "reply": result["reply"],
                "provider": result["provider"],
                "sources": result["sources"],
            }

        result = await generate_ai_response(prompt)
        return {
            "success": True,
            "reply": result["reply"],
            "provider": result["provider"],
            "sources": [],
        }

    except RuntimeError as exc:
        logger.warning("Intelligence provider unavailable: %s", type(exc).__name__)
        raise HTTPException(
            status_code=503,
            detail="AI service is unavailable. Check your provider configuration and try again.",
        )
    except Exception:
        logger.exception("Business intelligence request failed")
        raise HTTPException(
            status_code=502,
            detail="Unable to generate business intelligence right now.",
        )
