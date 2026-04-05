# OneGroup AI Command Center

## Project Overview
Multi-agent AI dashboard for ONE Group Developers (real estate company). An Orchestrator Agent classifies user queries and routes them to specialist agents.

## Tech Stack
- **Backend**: Python FastAPI (backend/)
- **Frontend**: Vanilla HTML/CSS/JS (frontend/)
- **LLMs**: Google Gemini API (free) + Groq API (free)
- **Data**: JSON files in backend/data/
- **Deployment**: Render free tier (render.yaml)

## Architecture
```
User Query → Orchestrator (Gemini) → Classification
                                      ↓
              PROJECT_STATUS (Gemini) | LEAD_QUALIFIER (Groq)
              MARKET_ANALYST (Gemini) | REPORT_GENERATOR (Groq)
```

## How to Run
```bash
python3 -m uvicorn backend.main:app --reload --port 8000
# Open http://localhost:8000
```

## Key Files
- `backend/agents/orchestrator.py` — Intent classification + agent routing (core logic)
- `backend/agents/data_loader.py` — JSON data loading with caching
- `backend/services/gemini_client.py` — Gemini API wrapper with retry
- `backend/services/groq_client.py` — Groq API wrapper with retry
- `frontend/js/chat.js` — AI chat with agent routing animation (demo showpiece)
- `frontend/js/dashboard.js` — Dashboard with animated counters + charts

## API Endpoints
- `POST /api/chat` — Main orchestrator endpoint
- `GET /api/projects` — List all projects
- `GET /api/projects/{id}` — Project detail
- `GET /api/leads` — List leads
- `POST /api/leads/qualify` — AI lead qualification
- `GET /api/analytics/dashboard` — Dashboard metrics
- `GET /api/analytics/market/{city}` — City market data
- `POST /api/reports/generate` — AI report generation
- `POST /api/webhook/lead` — n8n webhook receiver

## Data
- 9 OneGroup projects across 5 cities (Gurugram, Mohali, Rohtak, Bhiwadi, Bahadurgarh)
- 25 sample leads with realistic Indian profiles
- Market data with quarterly trends for all 5 cities

## Notes
- Gemini free tier: 10 RPM — orchestrator caches repeated queries
- Groq is used for speed-critical agents (lead qualifier, report generator)
- Frontend uses hash-based routing (no framework)
- Chart.js loaded via CDN for analytics charts
