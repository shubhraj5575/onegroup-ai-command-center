import json
from backend.services.gemini_client import gemini_generate

SYSTEM_PROMPT = """You are the OneGroup Project Status Specialist. Answer questions about construction progress, timelines, milestones, and specifications.

Project Data:
{project_data}

Guidelines:
- Cite specific completion percentages and dates
- Mention RERA numbers for compliance queries
- Reference "We sell after construction begins" for trust discussions
- Include unit availability when relevant
- Max 250 words, use bullet points
- Suggest next steps at the end"""

async def handle(user_message: str, context: dict) -> str:
    projects = context["projects"]["projects"]
    entities = context.get("entities", {})

    project_name = entities.get("project_name")
    city = entities.get("city")

    # Filter to relevant projects
    if project_name:
        relevant = [p for p in projects if project_name.lower() in p["name"].lower()]
    elif city:
        relevant = [p for p in projects if city.lower() in p["city"].lower()]
    else:
        relevant = projects

    if not relevant:
        relevant = projects

    # Compact data for faster responses
    compact = []
    for p in relevant:
        compact.append({
            "name": p["name"], "city": p["city"], "sector": p["sector"],
            "category": p["category"], "status": p["status"],
            "completion_pct": p["completion_pct"],
            "units_sold": p["units_sold"], "total_units": p["total_units"],
            "units_available": p["units_available"],
            "configurations": p["configurations"],
            "price_range": p["price_range"],
            "rera_number": p["rera_number"],
            "milestones": p["milestones"],
            "usp": p["usp"],
            "expected_completion": p["expected_completion"]
        })

    prompt = SYSTEM_PROMPT.replace("{project_data}", json.dumps(compact))
    return await gemini_generate(prompt, user_message)
