from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from backend.agents.data_loader import load_projects, load_leads
from backend.agents.lead_qualifier import qualify_lead

router = APIRouter()

class LeadQualifyRequest(BaseModel):
    name: str
    budget: str
    city: str
    configuration: str
    occupation: Optional[str] = ""
    notes: Optional[str] = ""

class WebhookLeadRequest(BaseModel):
    name: str
    phone: Optional[str] = ""
    email: Optional[str] = ""
    budget: Optional[str] = ""
    city: Optional[str] = ""
    configuration: Optional[str] = ""
    source: Optional[str] = "n8n Webhook"
    notes: Optional[str] = ""

@router.get("/leads")
async def get_leads():
    data = load_leads()
    return data["leads"]

@router.post("/leads/qualify")
async def qualify(request: LeadQualifyRequest):
    projects = load_projects()["projects"]
    lead_data = request.model_dump()
    result = await qualify_lead(lead_data, projects)
    return {"qualification": result, "agent_used": "Lead Qualifier (Groq)"}

@router.post("/webhook/lead")
async def webhook_lead(request: WebhookLeadRequest):
    projects = load_projects()["projects"]
    lead_data = request.model_dump()
    result = await qualify_lead(lead_data, projects)
    return {
        "status": "received",
        "lead_name": request.name,
        "qualification": result,
        "agent_used": "Lead Qualifier (Groq)"
    }
