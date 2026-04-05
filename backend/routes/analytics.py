from fastapi import APIRouter, HTTPException
from backend.agents.data_loader import load_projects, load_leads, load_market_data

router = APIRouter()

@router.get("/analytics/dashboard")
async def dashboard_analytics():
    projects = load_projects()["projects"]
    leads = load_leads()["leads"]

    ongoing = [p for p in projects if p["status"] == "ongoing"]
    completed = [p for p in projects if p["status"] == "completed"]

    total_units_sold = sum(p["units_sold"] for p in projects)
    total_units = sum(p["total_units"] for p in projects)
    avg_completion = round(sum(p["completion_pct"] for p in ongoing) / len(ongoing), 1) if ongoing else 0

    hot_leads = len([l for l in leads if l["status"] == "hot"])
    warm_leads = len([l for l in leads if l["status"] == "warm"])
    cold_leads = len([l for l in leads if l["status"] == "cold"])

    # Estimate revenue pipeline from sold units
    revenue_estimate = 0
    for p in projects:
        try:
            price_str = p["price_range"].split(" - ")[0].strip()
            if "Cr" in price_str:
                base = float(price_str.replace("Cr", "").strip())
                revenue_estimate += p["units_sold"] * base
            elif "Lac" in price_str:
                base = float(price_str.replace("Lac", "").strip()) / 100
                revenue_estimate += p["units_sold"] * base
        except (ValueError, IndexError):
            pass

    cities = list(set(p["city"] for p in projects))

    return {
        "total_projects": len(projects),
        "ongoing_projects": len(ongoing),
        "completed_projects": len(completed),
        "total_units": total_units,
        "total_units_sold": total_units_sold,
        "avg_completion": avg_completion,
        "total_leads": len(leads),
        "hot_leads": hot_leads,
        "warm_leads": warm_leads,
        "cold_leads": cold_leads,
        "revenue_pipeline_cr": round(revenue_estimate, 1),
        "cities_active": len(cities),
        "cities": cities,
        "lead_sources": _count_by_field(leads, "source"),
        "leads_by_city": _count_by_field(leads, "interested_city"),
        "projects_by_status": {"ongoing": len(ongoing), "completed": len(completed)}
    }

@router.get("/analytics/market/{city}")
async def market_analytics(city: str):
    market = load_market_data()["cities"]
    # Case-insensitive lookup
    for key, data in market.items():
        if key.lower() == city.lower():
            return {"city": key, **data}
    raise HTTPException(status_code=404, detail=f"Market data not found for {city}")

def _count_by_field(items: list, field: str) -> dict:
    counts = {}
    for item in items:
        val = item.get(field, "Unknown")
        counts[val] = counts.get(val, 0) + 1
    return counts
