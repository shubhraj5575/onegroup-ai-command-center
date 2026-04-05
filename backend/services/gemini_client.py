import google.generativeai as genai
import asyncio
from backend.config import GEMINI_API_KEY, GEMINI_MODEL

genai.configure(api_key=GEMINI_API_KEY)

_model = None

def get_model():
    global _model
    if _model is None:
        _model = genai.GenerativeModel(GEMINI_MODEL)
    return _model

async def gemini_generate(system_prompt: str, user_message: str, max_retries: int = 2) -> str:
    model = get_model()
    full_prompt = f"{system_prompt}\n\nUser: {user_message}"

    for attempt in range(max_retries):
        try:
            response = await asyncio.to_thread(
                model.generate_content, full_prompt
            )
            return response.text
        except Exception as e:
            if "429" in str(e) or "quota" in str(e).lower():
                # Fall back to Groq
                from backend.services.groq_client import groq_generate
                return await groq_generate(system_prompt, user_message)
            if attempt < max_retries - 1:
                await asyncio.sleep(2)
                continue
            # Final fallback to Groq
            from backend.services.groq_client import groq_generate
            return await groq_generate(system_prompt, user_message)

async def check_gemini_health() -> bool:
    try:
        model = get_model()
        response = await asyncio.to_thread(
            model.generate_content, "Reply with just: OK"
        )
        return bool(response.text)
    except Exception:
        return False
