from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def list_projects():
    return {"message": "项目列表"}

@router.post("/")
async def create_project():
    return {"message": "创建项目"}

@router.get("/{project_id}")
async def get_project(project_id: int):
    return {"message": f"获取项目 {project_id}"}
