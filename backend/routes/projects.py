from fastapi import APIRouter, HTTPException
from backend.agents.data_loader import load_projects

router = APIRouter()

@router.get("/projects")
async def get_projects():
    data = load_projects()
    return data["projects"]

@router.get("/projects/{project_id}")
async def get_project(project_id: str):
    data = load_projects()
    for project in data["projects"]:
        if project["id"] == project_id:
            return project
    raise HTTPException(status_code=404, detail="Project not found")
