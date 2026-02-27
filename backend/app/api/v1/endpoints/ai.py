from fastapi import APIRouter

router = APIRouter()

@router.post("/parse")
async def parse_query():
    return {"message": "解析自然语言查询"}

@router.post("/suggest")
async def suggest_queries():
    return {"message": "查询建议"}
