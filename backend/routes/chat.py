from fastapi import APIRouter
from pydantic import BaseModel
from backend.agents.orchestrator import orchestrate
import traceback

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

@router.post("/chat")
async def chat(request: ChatRequest):
    try:
        result = await orchestrate(request.message)
        return result
    except Exception as e:
        return {
            "agent_selected": "ERROR",
            "agent_name": "System",
            "agent_icon": "error",
            "agent_model": "None",
            "agent_description": "Error occurred",
            "confidence": 0,
            "reasoning": str(e),
            "entities": {},
            "response": f"Error: {str(e)}\n\nTraceback:\n{traceback.format_exc()}",
            "classify_time_ms": 0,
            "agent_time_ms": 0,
            "response_time_ms": 0,
            "cached": False
        }
