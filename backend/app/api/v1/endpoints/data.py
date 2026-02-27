from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc, asc
from typing import List, Optional, Dict, Any

from app.schemas.data import (
    FilterOptionsResponse, DataQueryRequest, DataQueryResponse,
    AggregateQueryRequest, AggregateQueryResponse
)
from app.database.session import get_db
from app.database.models import SalesData

router = APIRouter()

# 允许的查询字段白名单
ALLOWED_FIELDS = {
    'manufacturer', 'brand', 'model', 'trim', 'body_type', 'fuel_type',
    'price_min', 'price_max', 'price_avg', 'sales_volume', 'insurance_volume',
    'yoy_growth', 'mom_growth', 'region', 'year', 'month', 'data_date'
}

@router.get("/filters/options", response_model=FilterOptionsResponse)
async def get_filter_options(db: AsyncSession = Depends(get_db)):
    """获取筛选选项"""
    
    # 获取品牌列表
    brand_result = await db.execute(
        select(SalesData.brand).distinct().order_by(SalesData.brand)
    )
    brands = [r[0] for r in brand_result.fetchall() if r[0]]
    
    # 获取厂商列表
    manufacturer_result = await db.execute(
        select(SalesData.manufacturer).distinct().order_by(SalesData.manufacturer)
    )
    manufacturers = [r[0] for r in manufacturer_result.fetchall() if r[0]]
    
    # 获取车型列表 (限制数量)
    model_result = await db.execute(
        select(SalesData.model).distinct().limit(1000)
    )
    models = [r[0] for r in model_result.fetchall() if r[0]]
    
    # 获取车身形式
    body_type_result = await db.execute(
        select(SalesData.body_type).distinct()
    )
    body_types = [r[0] for r in body_type_result.fetchall() if r[0]]
    
    # 获取能源类型
    fuel_type_result = await db.execute(
        select(SalesData.fuel_type).distinct()
    )
    fuel_types = [r[0] for r in fuel_type_result.fetchall() if r[0]]
    
    # 获取年份范围
    year_result = await db.execute(
        select(SalesData.year).distinct().order_by(desc(SalesData.year))
    )
    years = [r[0] for r in year_result.fetchall() if r[0]]
    
    # 获取价格范围
    price_result = await db.execute(
        select(func.min(SalesData.price_min), func.max(SalesData.price_max))
    )
    price_row = price_result.fetchone()
    price_range = {
        "min": float(price_row[0]) if price_row[0] else 0,
        "max": float(price_row[1]) if price_row[1] else 100
    }
    
    return FilterOptionsResponse(
        manufacturers=manufacturers,
        brands=brands,
        models=models,
        body_types=body_types,
        fuel_types=fuel_types,
        years=years,
        months=list(range(1, 13)),
        price_range=price_range
    )

@router.post("/query", response_model=DataQueryResponse)
async def query_data(request: DataQueryRequest, db: AsyncSession = Depends(get_db)):
    """数据查询"""
    
    # 构建查询
    query = select(SalesData)
    
    # 应用筛选
    filters = []
    for field, value in request.filters.items():
        if field not in ALLOWED_FIELDS:
            continue
            
        column = getattr(SalesData, field)
        
        if isinstance(value, list):
            # 多选筛选
            filters.append(column.in_(value))
        elif isinstance(value, dict):
            # 范围筛选
            if 'min' in value and value['min'] is not None:
                filters.append(column >= value['min'])
            if 'max' in value and value['max'] is not None:
                filters.append(column <= value['max'])
        else:
            # 单值筛选
            filters.append(column == value)
    
    if filters:
        query = query.where(and_(*filters))
    
    # 统计总数
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # 应用排序
    for sort_item in request.sort:
        field = sort_item.get('field')
        order = sort_item.get('order', 'asc')
        if field in ALLOWED_FIELDS:
            column = getattr(SalesData, field)
            if order == 'desc':
                query = query.order_by(desc(column))
            else:
                query = query.order_by(asc(column))
    
    # 默认排序
    if not request.sort:
        query = query.order_by(desc(SalesData.sales_volume))
    
    # 应用分页
    offset = (request.page - 1) * request.page_size
    query = query.offset(offset).limit(request.page_size)
    
    # 执行查询
    result = await db.execute(query)
    rows = result.scalars().all()
    
    # 转换为字典
    data = []
    for row in rows:
        item = {field: getattr(row, field) for field in request.fields if hasattr(row, field)}
        if not request.fields:
            item = {
                'id': row.id,
                'year': row.year,
                'month': row.month,
                'manufacturer': row.manufacturer,
                'brand': row.brand,
                'model': row.model,
                'body_type': row.body_type,
                'fuel_type': row.fuel_type,
                'price_min': float(row.price_min) if row.price_min else None,
                'price_max': float(row.price_max) if row.price_max else None,
                'sales_volume': row.sales_volume,
                'insurance_volume': row.insurance_volume,
            }
        data.append(item)
    
    return DataQueryResponse(
        data=data,
        total=total,
        page=request.page,
        page_size=request.page_size
    )

@router.post("/aggregate", response_model=AggregateQueryResponse)
async def aggregate_data(request: AggregateQueryRequest, db: AsyncSession = Depends(get_db)):
    """聚合查询"""
    
    # 验证分组字段
    for field in request.group_by:
        if field not in ALLOWED_FIELDS:
            raise HTTPException(status_code=400, detail=f"无效的分组字段: {field}")
    
    # 构建 SELECT 子句
    select_columns = [getattr(SalesData, field) for field in request.group_by]
    
    # 构建聚合列
    metric_columns = []
    for metric in request.metrics:
        field = metric.get('field')
        agg = metric.get('agg', 'sum')
        alias = metric.get('alias') or f"{agg}_{field}"
        
        if field not in ALLOWED_FIELDS:
            continue
            
        column = getattr(SalesData, field)
        
        if agg == 'sum':
            metric_columns.append((func.sum(column).label(alias), alias))
        elif agg == 'avg':
            metric_columns.append((func.avg(column).label(alias), alias))
        elif agg == 'count':
            metric_columns.append((func.count(column).label(alias), alias))
        elif agg == 'max':
            metric_columns.append((func.max(column).label(alias), alias))
        elif agg == 'min':
            metric_columns.append((func.min(column).label(alias), alias))
    
    # 构建查询
    query = select(*select_columns, *[m[0] for m in metric_columns])
    
    # 应用筛选
    filters = []
    for field, value in request.filters.items():
        if field not in ALLOWED_FIELDS:
            continue
        column = getattr(SalesData, field)
        if isinstance(value, list):
            filters.append(column.in_(value))
        else:
            filters.append(column == value)
    
    if filters:
        query = query.where(and_(*filters))
    
    # 分组
    query = query.group_by(*select_columns)
    
    # 统计总数
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # 应用排序
    for sort_item in request.sort:
        field = sort_item.get('field')
        order = sort_item.get('order', 'asc')
        if order == 'desc':
            query = query.order_by(desc(field))
        else:
            query = query.order_by(asc(field))
    
    # 限制结果数
    query = query.limit(request.limit)
    
    # 执行查询
    result = await db.execute(query)
    rows = result.fetchall()
    
    # 转换为字典
    data = []
    for row in rows:
        item = {}
        for i, field in enumerate(request.group_by):
            item[field] = row[i]
        for i, (_, alias) in enumerate(metric_columns):
            item[alias] = row[len(request.group_by) + i]
        data.append(item)
    
    return AggregateQueryResponse(data=data, total=total)
