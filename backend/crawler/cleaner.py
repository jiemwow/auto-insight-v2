"""
数据清洗和标准化模块
"""
import re
from typing import Dict, List, Optional
from datetime import datetime
import structlog

logger = structlog.get_logger()

class DataCleaner:
    """数据清洗器"""
    
    # 品牌标准化映射
    BRAND_MAPPING = {
        "BYD": "比亚迪",
        "Tesla": "特斯拉",
        "VW": "大众",
        "Toyota": "丰田",
        "Honda": "本田",
        # TODO: 补充更多映射
    }
    
    # 车身形式标准化
    BODY_TYPE_MAPPING = {
        "SUV": "SUV",
        "轿车": "轿车",
        "sedan": "轿车",
        "MPV": "MPV",
        "跑车": "跑车",
        "sports": "跑车",
        "皮卡": "皮卡",
        "pickup": "皮卡",
    }
    
    # 能源类型标准化
    FUEL_TYPE_MAPPING = {
        "纯电动": "纯电",
        "EV": "纯电",
        "插电混动": "插混",
        "PHEV": "插混",
        "增程式": "增程",
        "EREV": "增程",
        "燃油": "燃油",
        "汽油": "燃油",
    }
    
    def clean(self, data: List[Dict], year: int, month: int) -> List[Dict]:
        """
        清洗数据
        
        Args:
            data: 原始数据列表
            year: 数据年份
            month: 数据月份
            
        Returns:
            清洗后的数据列表
        """
        cleaned = []
        
        for item in data:
            try:
                cleaned_item = self._clean_item(item, year, month)
                if cleaned_item:
                    cleaned.append(cleaned_item)
            except Exception as e:
                logger.warning(f"清洗数据失败: {e}, item={item}")
                continue
        
        logger.info(f"清洗完成: {len(data)} -> {len(cleaned)}")
        return cleaned
    
    def _clean_item(self, item: Dict, year: int, month: int) -> Optional[Dict]:
        """清洗单条数据"""
        # 必需字段检查
        if not item.get("brand") or not item.get("model"):
            return None
        
        # 标准化品牌
        brand = self._normalize_brand(item.get("brand", ""))
        
        # 标准化车型
        model = item.get("model", "").strip()
        
        # 解析厂商（从品牌推断或使用默认值）
        manufacturer = item.get("manufacturer") or self._infer_manufacturer(brand)
        
        # 标准化车身形式
        body_type = self._normalize_body_type(item.get("body_type", ""))
        
        # 标准化能源类型
        fuel_type = self._normalize_fuel_type(item.get("fuel_type", ""))
        
        # 解析价格
        price_min, price_max = self._parse_price(item.get("price"))
        
        # 解析销量
        sales_volume = self._parse_number(item.get("sales_volume", 0))
        
        # 构建清洗后的数据
        return {
            "data_date": f"{year}-{month:02d}-01",
            "year": year,
            "month": month,
            "manufacturer": manufacturer,
            "brand": brand,
            "model": model,
            "trim": item.get("trim", ""),
            "body_type": body_type,
            "fuel_type": fuel_type,
            "price_min": price_min,
            "price_max": price_max,
            "price_avg": (price_min + price_max) / 2 if price_min and price_max else None,
            "sales_volume": sales_volume,
            "insurance_volume": item.get("insurance_volume", sales_volume),
            "yoy_growth": item.get("yoy_growth"),
            "mom_growth": item.get("mom_growth"),
            "region": item.get("region", "全国"),
            "source": item.get("source", "unknown"),
        }
    
    def _normalize_brand(self, brand: str) -> str:
        """标准化品牌名称"""
        brand = brand.strip()
        return self.BRAND_MAPPING.get(brand, brand)
    
    def _infer_manufacturer(self, brand: str) -> str:
        """从品牌推断厂商"""
        # 简单的映射关系，实际可能需要更复杂的逻辑
        manufacturer_map = {
            "比亚迪": "比亚迪汽车",
            "特斯拉": "特斯拉中国",
            "大众": "上汽大众/一汽大众",
            "丰田": "广汽丰田/一汽丰田",
            "本田": "广汽本田/东风本田",
        }
        return manufacturer_map.get(brand, brand)
    
    def _normalize_body_type(self, body_type: str) -> str:
        """标准化车身形式"""
        body_type = body_type.strip()
        return self.BODY_TYPE_MAPPING.get(body_type, body_type)
    
    def _normalize_fuel_type(self, fuel_type: str) -> str:
        """标准化能源类型"""
        fuel_type = fuel_type.strip()
        return self.FUEL_TYPE_MAPPING.get(fuel_type, fuel_type)
    
    def _parse_price(self, price) -> tuple:
        """解析价格"""
        if isinstance(price, tuple) and len(price) == 2:
            return price
        
        if isinstance(price, str):
            # 匹配 "10.58-15.58万" 格式
            match = re.search(r'(\d+\.?\d*)\s*-\s*(\d+\.?\d*)', price)
            if match:
                return float(match.group(1)), float(match.group(2))
            
            # 匹配单个价格
            match = re.search(r'(\d+\.?\d*)', price)
            if match:
                p = float(match.group(1))
                return p, p
        
        return None, None
    
    def _parse_number(self, value) -> int:
        """解析数字"""
        if isinstance(value, int):
            return value
        
        if isinstance(value, str):
            # 移除逗号和空格
            value = value.replace(",", "").replace(" ", "")
            
            # 处理 "万" 单位
            if "万" in value:
                num = float(value.replace("万", ""))
                return int(num * 10000)
            
            # 提取数字
            match = re.search(r'(\d+)', value)
            return int(match.group(1)) if match else 0
        
        return 0
    
    def deduplicate(self, data: List[Dict]) -> List[Dict]:
        """
        数据去重
        
        策略：同一车型在同一月份，优先保留销量更高的记录
        """
        seen = {}
        
        for item in data:
            key = (item.get("data_date"), item.get("brand"), item.get("model"), item.get("trim"))
            
            if key not in seen:
                seen[key] = item
            else:
                # 保留销量更高的
                if item.get("sales_volume", 0) > seen[key].get("sales_volume", 0):
                    seen[key] = item
        
        return list(seen.values())


if __name__ == "__main__":
    # 测试
    cleaner = DataCleaner()
    
    test_data = [
        {
            "brand": "BYD",
            "model": "汉",
            "sales_volume": "1.2万",
            "price": "20.98-27.95万",
            "source": "dongchedi",
        }
    ]
    
    result = cleaner.clean(test_data, 2024, 1)
    print(result)
