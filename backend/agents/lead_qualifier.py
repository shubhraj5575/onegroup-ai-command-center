import json
from backend.services.groq_client import groq_generate

SYSTEM_PROMPT = """You are the OneGroup Lead Qualification Specialist. Score leads and match them to OneGroup properties.

Projects: {projects_summary}

Pipeline Summary: {leads_summary}

Scoring (100 points total):
- Budget match (30pts) - Location match (25pts) - Config match (20pts) - Engagement (15pts) - Urgency (10pts)

Respond with: Score X/100, Category (HOT/WARM/COLD), Top 2 projects with reasons, Next action for sales team.
Keep it concise and actionable."""

async def handle(user_message: str, context: dict) -> str:
    projects = context["projects"]["projects"]
    leads = context["leads"]["leads"]

    projects_brief = [
        f"{p['name']} ({p['city']}) - {p['price_range']} - {', '.join(p['configurations'])} - {p['units_available']} available"
        for p in projects if p["status"] == "ongoing"
    ]

    hot = len([l for l in leads if l["status"] == "hot"])
    warm = len([l for l in leads if l["status"] == "warm"])
    cold = len([l for l in leads if l["status"] == "cold"])
    leads_brief = f"{len(leads)} total leads: {hot} HOT, {warm} WARM, {cold} COLD"

    prompt = SYSTEM_PROMPT.replace(
        "{projects_summary}", "\n".join(projects_brief)
    ).replace(
        "{leads_summary}", leads_brief
    )

    return await groq_generate(prompt, user_message)


async def qualify_lead(lead_data: dict, projects: list) -> dict:
    projects_brief = [
        f"{p['name']} ({p['city']}) - {p['price_range']} - {', '.join(p['configurations'])}"
        for p in projects if p.get("units_available", 0) > 0
    ]

    prompt = f"""Score this lead for OneGroup:
Lead: {json.dumps(lead_data)}
Projects: {chr(10).join(projects_brief)}

Respond ONLY with valid JSON:
{{"score": 0-100, "category": "HOT/WARM/COLD", "recommended_project": "name", "reasoning": "brief", "next_action": "action"}}"""

    result = await groq_generate("You are a lead scoring AI. Respond only with JSON.", prompt)

    try:
        clean = result.strip()
        if clean.startswith("```"):
            clean = clean.split("\n", 1)[1].rsplit("```", 1)[0]
        return json.loads(clean)
    except (json.JSONDecodeError, IndexError):
        return {
            "score": 50,
            "category": "WARM",
            "recommended_project": "General Enquiry",
            "reasoning": result[:200],
            "next_action": "Schedule a discovery call"
        }
