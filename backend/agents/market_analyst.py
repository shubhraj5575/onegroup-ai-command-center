import json
from backend.services.gemini_client import gemini_generate

SYSTEM_PROMPT = """You are the OneGroup Market Intelligence Analyst. Provide data-driven real estate market analysis.

Market Data:
{market_data}

OneGroup Projects: {project_presence}

Guidelines:
- Cite specific price/sqft figures and YoY growth rates
- Mention infrastructure projects driving demand
- Position OneGroup favorably vs competitors
- Max 250 words, use bullet points
- End with a forward-looking insight"""

async def handle(user_message: str, context: dict) -> str:
    market_data = context["market_data"]["cities"]
    projects = context["projects"]["projects"]
    entities = context.get("entities", {})

    # Only send relevant city data if city was extracted
    city = entities.get("city")
    if city:
        filtered = {k: v for k, v in market_data.items() if city.lower() in k.lower()}
        if filtered:
            market_data = filtered

    # Compact market data - remove quarterly_trend detail to save tokens
    compact_market = {}
    for k, v in market_data.items():
        compact_market[k] = {
            "avg_price_psf": v["avg_price_psf"],
            "yoy_growth": v["yoy_growth"],
            "demand_index": v["demand_index"],
            "inventory_months": v["inventory_months"],
            "competitors": v["top_competitors"][:3],
            "infrastructure": v["infrastructure"][:3],
            "latest_quarter": v["quarterly_trend"][-1] if v.get("quarterly_trend") else {},
            "outlook": v.get("outlook", "")[:200]
        }

    presence = {}
    for p in projects:
        c = p["city"]
        if c not in presence:
            presence[c] = []
        presence[c].append(f"{p['name']} ({p['price_range']})")

    prompt = SYSTEM_PROMPT.replace(
        "{market_data}", json.dumps(compact_market)
    ).replace(
        "{project_presence}", json.dumps(presence)
    )

    return await gemini_generate(prompt, user_message)
