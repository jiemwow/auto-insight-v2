from fastapi import APIRouter

router = APIRouter()

@router.post("/bubble")
async def bubble_chart():
    return {"message": "气泡图数据"}

@router.post("/trend")
async def trend_chart():
    return {"message": "趋势图数据"}

@router.post("/bar")
async def bar_chart():
    return {"message": "柱状图数据"}
