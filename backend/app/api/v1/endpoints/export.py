from fastapi import APIRouter

router = APIRouter()

@router.post("/excel")
async def export_excel():
    return {"message": "导出 Excel"}

@router.post("/png")
async def export_png():
    return {"message": "导出 PNG"}
