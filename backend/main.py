from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from backend.routes import chat, projects, leads, analytics, reports

app = FastAPI(title="OneGroup AI Command Center", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api")
app.include_router(projects.router, prefix="/api")
app.include_router(leads.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(reports.router, prefix="/api")

@app.get("/api/health")
async def health():
    from backend.config import GEMINI_API_KEY, GROQ_API_KEY
    return {
        "status": "ok",
        "service": "OneGroup AI Command Center",
        "gemini_key_set": bool(GEMINI_API_KEY),
        "groq_key_set": bool(GROQ_API_KEY)
    }

app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")
