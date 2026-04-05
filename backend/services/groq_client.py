from groq import Groq
import asyncio
from backend.config import GROQ_API_KEY, GROQ_MODEL

_client = None

def get_client():
    global _client
    if _client is None:
        _client = Groq(api_key=GROQ_API_KEY)
    return _client

async def groq_generate(system_prompt: str, user_message: str, max_retries: int = 3) -> str:
    client = get_client()

    for attempt in range(max_retries):
        try:
            response = await asyncio.to_thread(
                client.chat.completions.create,
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message}
                ],
                temperature=0.7,
                max_tokens=2048
            )
            return response.choices[0].message.content
        except Exception as e:
            if "429" in str(e) and attempt < max_retries - 1:
                wait_time = (2 ** attempt) * 2
                await asyncio.sleep(wait_time)
                continue
            if attempt == max_retries - 1:
                return f"I'm currently experiencing high demand. Please try again in a moment. (Error: {str(e)[:100]})"
            raise

async def check_groq_health() -> bool:
    try:
        client = get_client()
        response = await asyncio.to_thread(
            client.chat.completions.create,
            model=GROQ_MODEL,
            messages=[{"role": "user", "content": "Reply with just: OK"}],
            max_tokens=5
        )
        return bool(response.choices[0].message.content)
    except Exception:
        return False
