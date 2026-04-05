from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import time
from backend.agents.report_generator import handle as report_handle
from backend.agents.data_loader import load_projects, load_leads, load_market_data

router = APIRouter()

class ReportRequest(BaseModel):
    report_type: Optional[str] = "executive_summary"
    city: Optional[str] = None

@router.post("/reports/generate")
async def generate_report(request: ReportRequest):
    start = time.time()

    context = {
        "projects": load_projects(),
        "leads": load_leads(),
        "market_data": load_market_data(),
        "entities": {"city": request.city}
    }

    prompt = f"Generate a {request.report_type.replace('_', ' ')} report"
    if request.city:
        prompt += f" for {request.city}"

    report = await report_handle(prompt, context)
    elapsed = int((time.time() - start) * 1000)

    return {
        "report": report,
        "report_type": request.report_type,
        "generation_time_ms": elapsed,
        "agent_used": "Report Generator (Groq)"
    }
