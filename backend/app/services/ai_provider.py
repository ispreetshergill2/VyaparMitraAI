import os
import asyncio
import logging
from typing import Any

import httpx
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

TIMEOUT = httpx.Timeout(45.0, connect=10.0)


async def _openai_compatible_request(
    provider: str,
    url: str,
    api_key: str,
    model: str,
    prompt: str,
) -> str:
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    if provider == "OpenRouter":
        headers["HTTP-Referer"] = "http://localhost:5173"
        headers["X-Title"] = "MarketMate AI"

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are MarketMate AI, an expert digital marketing "
                    "assistant for small businesses. Give practical, "
                    "clear, honest and actionable advice."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.7,
    }

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        response = await client.post(
            url,
            headers=headers,
            json=payload,
        )
        response.raise_for_status()
        data = response.json()

    content = data["choices"][0]["message"]["content"]

    if not isinstance(content, str) or not content.strip():
        raise ValueError(f"{provider} returned an empty response.")

    return content.strip()


async def _gemini_request(prompt: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError("Gemini API key is not configured.")

    async with genai.Client(api_key=api_key).aio as client:
        response = await client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-3.8-flash"),
            contents=prompt,
        )

    if not response.text or not response.text.strip():
        raise ValueError("Gemini returned an empty response.")

    return response.text.strip()


async def generate_ai_response(prompt: str) -> dict[str, Any]:
    providers = [
        {
            "name": "Groq",
            "key": "GROQ_API_KEY",
            "model": "GROQ_MODEL",
            "url": "https://api.groq.com/openai/v1/chat/completions",
        },
        {
            "name": "OpenRouter",
            "key": "OPENROUTER_API_KEY",
            "model": "OPENROUTER_MODEL",
            "url": "https://openrouter.ai/api/v1/chat/completions",
        },
    ]

    failures = []

    for provider in providers:
        api_key = os.getenv(provider["key"])
        model = os.getenv(provider["model"])

        if not api_key or not model:
            failures.append(f'{provider["name"]}: not configured')
            continue

        try:
            reply = await _openai_compatible_request(
                provider["name"],
                provider["url"],
                api_key,
                model,
                prompt,
            )

            return {
                "success": True,
                "reply": reply,
                "provider": provider["name"],
            }

        except Exception as error:
            logger.warning(
                "%s provider failed (%s). Trying next provider.",
                provider["name"],
                type(error).__name__,
            )
            failures.append(provider["name"])

    if os.getenv("GEMINI_API_KEY"):
        try:
            reply = await _gemini_request(prompt)

            return {
                "success": True,
                "reply": reply,
                "provider": "Gemini",
            }

        except Exception as error:
            logger.warning(
                "Gemini provider failed (%s).",
                type(error).__name__,
            )

    raise RuntimeError(
        "All configured AI providers are unavailable. Please try again later."
    )


async def transcribe_audio(
    audio_bytes: bytes,
    mime_type: str,
    language: str,
) -> str:
    """Transcribe uploaded voice audio with Gemini and model fallback."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("Gemini API key is not configured for voice transcription.")

    language_names = {
        "en": "English",
        "hi": "Hindi",
        "kn": "Kannada",
        "bn": "Bengali",
        "pa": "Punjabi",
    }
    language_name = language_names.get(language, "English")

    prompt = (
        f"Transcribe the spoken audio accurately in its original language. "
        f"The expected language is {language_name}, but recognize the actual "
        f"spoken language if it differs. Return only the words spoken. "
        f"Do not translate, summarize, explain, or add commentary."
    )
        # Convert browser recordings (WebM/Opus) into Gemini-friendly WAV.
    process = await asyncio.create_subprocess_exec(
        "ffmpeg",
        "-hide_banner",
        "-loglevel", "error",
        "-i", "pipe:0",
        "-vn",
        "-ac", "1",
        "-ar", "16000",
        "-f", "wav",
        "pipe:1",
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )

    wav_bytes, ffmpeg_error = await process.communicate(audio_bytes)

    if process.returncode != 0 or not wav_bytes:
        logger.error(
            "Audio conversion failed: %s",
            ffmpeg_error.decode(errors="replace")[:500],
        )
        raise ValueError(
            "Could not process the recording. Please try recording again."
        )

    audio_bytes = wav_bytes
    mime_type = "audio/wav"
    logger.info("Voice recording converted to WAV successfully.") 

    configured_model = os.getenv("GEMINI_AUDIO_MODEL", "").strip()
    models = list(dict.fromkeys(
        model for model in [
            configured_model,
            "gemini-3.7-flash",
            "gemini-3.6-flash",
            "gemini-3.5-flash",
        ] if model
    ))

    last_error = None

    async with genai.Client(api_key=api_key).aio as client:
        for model in models:
            for attempt in range(2):
                try:
                    response = await client.models.generate_content(
                        model=model,
                        contents=[
                            prompt,
                            types.Part.from_bytes(
                                data=audio_bytes,
                                mime_type=mime_type,
                            ),
                        ],
                    )

                    transcript = (response.text or "").strip()
                    if not transcript:
                        raise ValueError(
                            "Gemini could not detect speech in this recording."
                        )

                    logger.info("Voice transcription succeeded with %s.", model)
                    return transcript

                except ValueError:
                    raise
                except Exception as error:
                    last_error = error
                    logger.warning(
                        "Gemini transcription failed with %s (attempt %s): %s",
                        model,
                        attempt + 1,
                        type(error).__name__,
                    )

                    if attempt == 0:
                        await asyncio.sleep(1)

    raise RuntimeError(
        "Voice transcription is temporarily unavailable. Please try again."
    ) from last_error


async def generate_grounded_ai_response(prompt: str) -> dict[str, Any]:
    """Generate Gemini output with Google Search grounding and source metadata."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("Gemini API key is not configured for Market Radar.")

    async with genai.Client(api_key=api_key).aio as client:
        response = await client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-3.8-flash"),
            contents=prompt,
            config=types.GenerateContentConfig(
                tools=[types.Tool(google_search=types.GoogleSearch())],
                temperature=0.35,
            ),
        )

    reply = (response.text or "").strip()
    if not reply:
        raise ValueError("Gemini returned an empty grounded response.")

    sources: list[dict[str, str]] = []
    candidates = getattr(response, "candidates", None) or []

    for candidate in candidates:
        metadata = getattr(candidate, "grounding_metadata", None)
        chunks = getattr(metadata, "grounding_chunks", None) or []

        for chunk in chunks:
            web_source = getattr(chunk, "web", None)
            if not web_source:
                continue

            uri = getattr(web_source, "uri", None)
            title = getattr(web_source, "title", None)

            if uri and all(item["uri"] != uri for item in sources):
                sources.append({
                    "title": title or "Web source",
                    "uri": uri,
                })

    return {
        "reply": reply,
        "provider": "Gemini + Google Search",
        "sources": sources,
    }


async def generate_openrouter_market_response(prompt: str) -> dict[str, Any]:
    """Generate live, cited market research through OpenRouter web search."""
    api_key = os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        raise RuntimeError("OpenRouter API key is not configured.")

    model = (
        os.getenv("OPENROUTER_MARKET_MODEL")
        or os.getenv("OPENROUTER_MODEL")
        or "openrouter/free"
    )

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://marketmate-ai.vercel.app",
        "X-Title": "MarketMate AI",
    }

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are MarketMate AI Market Radar. "
                    "Research current market information using web search. "
                    "Be accurate, practical and transparent about uncertainty. "
                    "Never invent statistics, competitors or sources."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        "tools": [
            {
                "type": "openrouter:web_search",
                "parameters": {
                    "max_results": 5,
                    "max_uses": 1,
                    "max_total_results": 5,
                },
            }
        ],
        "max_tool_calls": 1,
        "temperature": 0.3,
    }

    market_timeout = httpx.Timeout(120.0, connect=15.0)
    last_error = None

    for attempt in range(2):
        try:
            async with httpx.AsyncClient(timeout=market_timeout) as client:
                response = await client.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                )

                if response.status_code == 401:
                    raise RuntimeError("OpenRouter rejected the API key.")

                response.raise_for_status()
                data = response.json()
                break

        except (httpx.TimeoutException, httpx.TransportError) as error:
            last_error = error
            logger.warning(
                "Market Radar provider attempt %s timed out or failed: %s",
                attempt + 1,
                type(error).__name__,
            )
            if attempt == 0:
                await asyncio.sleep(2)
    else:
        raise RuntimeError(
            "Market research provider did not respond after two attempts. "
            "Please try again shortly."
        ) from last_error

    choices = data.get("choices") or []
    if not choices:
        raise ValueError("OpenRouter returned no response choices.")

    message = choices[0].get("message") or {}
    reply = message.get("content") or ""

    if isinstance(reply, list):
        reply = "\n".join(
            item.get("text", "")
            for item in reply
            if isinstance(item, dict)
        )

    if not isinstance(reply, str) or not reply.strip():
        raise ValueError("OpenRouter returned an empty response.")

    sources = []
    for annotation in message.get("annotations") or []:
        citation = annotation.get("url_citation") or {}
        uri = citation.get("url")
        title = citation.get("title") or "Web source"

        if uri and uri.startswith(("https://", "http://")):
            if all(source["uri"] != uri for source in sources):
                sources.append({"title": title, "uri": uri})

    return {
        "success": True,
        "reply": reply.strip(),
        "provider": f"OpenRouter ({model}) + Web Search",
        "sources": sources,
    }
