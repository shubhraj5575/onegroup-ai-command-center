from fastapi import APIRouter
from pydantic import BaseModel
from backend.agents.orchestrator import orchestrate

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

@router.post("/chat")
async def chat(request: ChatRequest):
    result = await orchestrate(request.message)
    return result
