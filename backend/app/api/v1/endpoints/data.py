from fastapi import APIRouter

router = APIRouter()

@router.get("/filters/options")
async def get_filter_options():
    return {"message": "获取筛选选项"}

@router.post("/query")
async def query_data():
    return {"message": "数据查询"}

@router.post("/aggregate")
async def aggregate_data():
    return {"message": "聚合查询"}
