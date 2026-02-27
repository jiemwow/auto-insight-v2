from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str = None

@router.post("/login")
async def login(request: LoginRequest):
    # TODO: 实现登录逻辑
    return {"message": "登录成功", "token": "dummy_token"}

@router.post("/register")
async def register(request: RegisterRequest):
    # TODO: 实现注册逻辑
    return {"message": "注册成功"}

@router.post("/refresh")
async def refresh_token():
    # TODO: 实现 Token 刷新
    return {"message": "Token 刷新成功"}
