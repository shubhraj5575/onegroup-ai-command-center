import json
import time
from backend.services.groq_client import groq_generate
from backend.agents.project_status import handle as project_status_handle
from backend.agents.lead_qualifier import handle as lead_qualifier_handle
from backend.agents.market_analyst import handle as market_analyst_handle
from backend.agents.report_generator import handle as report_generator_handle
from backend.agents.data_loader import load_projects, load_leads, load_market_data

CLASSIFICATION_PROMPT = """You are the OneGroup AI Command Center orchestrator. Your ONLY job is to classify the user's intent and select the correct specialist agent.

Available agents:
1. PROJECT_STATUS - Questions about construction progress, timelines, milestones, completion percentages, project details, amenities, configurations, RERA numbers, specific property information, unit availability
2. LEAD_QUALIFIER - Questions about lead scoring, lead quality assessment, which property matches a buyer, customer qualification, budget matching, lead pipeline, follow-up suggestions
3. MARKET_ANALYST - Questions about price trends, market conditions, competitor analysis, investment potential, city comparisons, infrastructure impact, real estate market outlook, pricing data
4. REPORT_GENERATOR - Requests to generate reports, summaries, briefings, weekly/monthly updates, export data, create documents, compile information

Examples:
- "What's the status of The Saavira?" -> PROJECT_STATUS
- "How many units are left in ONE City Hamlet?" -> PROJECT_STATUS
- "Score this lead: budget 3Cr, Gurugram" -> LEAD_QUALIFIER
- "Which project is best for a 50 lac budget?" -> LEAD_QUALIFIER
- "How are Gurugram prices trending?" -> MARKET_ANALYST
- "Compare Mohali vs Bahadurgarh market" -> MARKET_ANALYST
- "Generate a weekly progress report" -> REPORT_GENERATOR
- "Give me a summary of all projects" -> REPORT_GENERATOR

User message: "{user_message}"

Respond with ONLY a valid JSON object (no markdown, no backticks):
{{"agent": "PROJECT_STATUS" or "LEAD_QUALIFIER" or "MARKET_ANALYST" or "REPORT_GENERATOR", "confidence": 0.0 to 1.0, "extracted_entities": {{"project_name": "string or null", "city": "string or null", "lead_id": "string or null", "report_type": "string or null"}}, "reasoning": "One sentence explaining why this agent was chosen"}}"""

AGENT_MAP = {
    "PROJECT_STATUS": {
        "handler": project_status_handle,
        "name": "Project Status Agent",
        "icon": "building",
        "model": "Gemini 2.0 Flash",
        "description": "Construction progress, timelines & milestones"
    },
    "LEAD_QUALIFIER": {
        "handler": lead_qualifier_handle,
        "name": "Lead Qualifier Agent",
        "icon": "target",
        "model": "Llama 3.1 8B (Groq)",
        "description": "Lead scoring & property matching"
    },
    "MARKET_ANALYST": {
        "handler": market_analyst_handle,
        "name": "Market Analyst Agent",
        "icon": "chart",
        "model": "Gemini 2.0 Flash",
        "description": "Price trends & competitor analysis"
    },
    "REPORT_GENERATOR": {
        "handler": report_generator_handle,
        "name": "Report Generator Agent",
        "icon": "document",
        "model": "Llama 3.1 8B (Groq)",
        "description": "Formatted reports & summaries"
    }
}

# Simple cache for repeated queries
_cache = {}

async def orchestrate(user_message: str) -> dict:
    start_time = time.time()

    # Check cache
    cache_key = user_message.strip().lower()
    if cache_key in _cache:
        cached = _cache[cache_key].copy()
        cached["cached"] = True
        cached["response_time_ms"] = int((time.time() - start_time) * 1000)
        return cached

    # Step 1: Classify intent
    classify_start = time.time()
    prompt = CLASSIFICATION_PROMPT.replace("{user_message}", user_message)
    classification_raw = await groq_generate("You are an intent classifier. Respond ONLY with valid JSON, no markdown.", prompt)
    classify_time = int((time.time() - classify_start) * 1000)

    # Parse classification
    try:
        clean = classification_raw.strip()
        if clean.startswith("```"):
            clean = clean.split("\n", 1)[1].rsplit("```", 1)[0]
        classification = json.loads(clean)
    except (json.JSONDecodeError, IndexError):
        classification = {
            "agent": "PROJECT_STATUS",
            "confidence": 0.5,
            "extracted_entities": {"project_name": None, "city": None, "lead_id": None, "report_type": None},
            "reasoning": "Could not parse intent, defaulting to Project Status agent"
        }

    agent_key = classification.get("agent", "PROJECT_STATUS")
    if agent_key not in AGENT_MAP:
        agent_key = "PROJECT_STATUS"

    agent_info = AGENT_MAP[agent_key]

    # Step 2: Load context data
    context = {
        "projects": load_projects(),
        "leads": load_leads(),
        "market_data": load_market_data(),
        "entities": classification.get("extracted_entities", {})
    }

    # Step 3: Route to specialist
    agent_start = time.time()
    response = await agent_info["handler"](user_message, context)
    agent_time = int((time.time() - agent_start) * 1000)

    total_time = int((time.time() - start_time) * 1000)

    result = {
        "agent_selected": agent_key,
        "agent_name": agent_info["name"],
        "agent_icon": agent_info["icon"],
        "agent_model": agent_info["model"],
        "agent_description": agent_info["description"],
        "confidence": classification.get("confidence", 0.7),
        "reasoning": classification.get("reasoning", ""),
        "entities": classification.get("extracted_entities", {}),
        "response": response,
        "classify_time_ms": classify_time,
        "agent_time_ms": agent_time,
        "response_time_ms": total_time,
        "cached": False
    }

    # Cache the result
    if len(_cache) > 50:
        _cache.clear()
    _cache[cache_key] = result

    return result
