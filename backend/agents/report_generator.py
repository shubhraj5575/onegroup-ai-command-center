import json
from datetime import datetime
from backend.services.groq_client import groq_generate

SYSTEM_PROMPT = """You are the OneGroup Report Generator. Create professional reports.

Date: {current_date}
Company: ONE Group Developers - "The ONE You Can Trust"

Portfolio: {projects_summary}
Pipeline: {leads_summary}
Markets: {market_summary}

Report types: Weekly Progress, Lead Pipeline, Market Intelligence, Executive Summary, City-Specific.
Use clear headings, bullet points, specific numbers. End with Action Items. Include tagline at bottom."""

async def handle(user_message: str, context: dict) -> str:
    projects = context["projects"]["projects"]
    leads = context["leads"]["leads"]
    market = context["market_data"]["cities"]

    ongoing = [p for p in projects if p["status"] == "ongoing"]
    completed = [p for p in projects if p["status"] == "completed"]

    projects_summary = "\n".join([
        f"- {p['name']} ({p['city']}): {p['completion_pct']}% complete, {p['units_sold']}/{p['total_units']} sold, {p['price_range']}"
        for p in projects
    ])

    hot = len([l for l in leads if l["status"] == "hot"])
    warm = len([l for l in leads if l["status"] == "warm"])
    cold = len([l for l in leads if l["status"] == "cold"])
    top_hot = ", ".join([f"{l['name']} ({l['interested_project']})" for l in leads if l["status"] == "hot"][:5])
    leads_summary = f"{len(leads)} leads: {hot} HOT, {warm} WARM, {cold} COLD. Top HOT: {top_hot}"

    market_summary = "\n".join([
        f"- {city}: Rs{d['avg_price_psf']}/sqft, {d['yoy_growth']}% YoY, demand={d['demand_index']}"
        for city, d in market.items()
    ])

    prompt = SYSTEM_PROMPT.replace(
        "{current_date}", datetime.now().strftime("%B %d, %Y")
    ).replace(
        "{projects_summary}", projects_summary
    ).replace(
        "{leads_summary}", leads_summary
    ).replace(
        "{market_summary}", market_summary
    )

    return await groq_generate(prompt, user_message)
