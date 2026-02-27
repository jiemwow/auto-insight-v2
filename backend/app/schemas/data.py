from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class FilterOptionsResponse(BaseModel):
    """筛选选项响应"""
    manufacturers: List[str]
    brands: List[str]
    models: List[str]
    body_types: List[str]
    fuel_types: List[str]
    years: List[int]
    months: List[int]
    price_range: Dict[str, float]

class DataQueryRequest(BaseModel):
    """数据查询请求"""
    filters: Dict[str, Any] = {}
    fields: List[str] = []
    sort: List[Dict[str, str]] = []
    page: int = 1
    page_size: int = 50

class DataQueryResponse(BaseModel):
    """数据查询响应"""
    data: List[Dict[str, Any]]
    total: int
    page: int
    page_size: int

class AggregateQueryRequest(BaseModel):
    """聚合查询请求"""
    filters: Dict[str, Any] = {}
    group_by: List[str]
    metrics: List[Dict[str, str]]  # [{"field": "sales_volume", "agg": "sum"}]
    sort: List[Dict[str, str]] = []
    limit: Optional[int] = 100

class AggregateQueryResponse(BaseModel):
    """聚合查询响应"""
    data: List[Dict[str, Any]]
    total: int
