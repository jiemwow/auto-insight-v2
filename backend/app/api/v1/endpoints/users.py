from fastapi import APIRouter

router = APIRouter()

@router.get("/profile")
async def get_profile():
    return {"message": "获取用户信息"}

@router.put("/profile")
async def update_profile():
    return {"message": "更新用户信息"}
