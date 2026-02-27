from fastapi import APIRouter

from app.api.v1.endpoints import auth, users, data, charts, projects, export, ai

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["认证"])
api_router.include_router(users.router, prefix="/users", tags=["用户"])
api_router.include_router(data.router, prefix="/data", tags=["数据"])
api_router.include_router(charts.router, prefix="/charts", tags=["图表"])
api_router.include_router(projects.router, prefix="/projects", tags=["项目"])
api_router.include_router(export.router, prefix="/export", tags=["导出"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
