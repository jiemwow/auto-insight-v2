import asyncio
import json
import re
from datetime import datetime, timedelta
from typing import List, Dict, Optional
from playwright.async_api import async_playwright
from bs4 import BeautifulSoup
import structlog

logger = structlog.get_logger()

class DongchediCrawler:
    """懂车帝销量数据爬虫"""
    
    BASE_URL = "https://www.dongchedi.com/sales"
    
    def __init__(self):
        self.logger = logger.bind(crawler="dongchedi")
    
    async def crawl_monthly(self, year: int, month: int) -> List[Dict]:
        """
        抓取某月销量数据
        
        Args:
            year: 年份
            month: 月份
            
        Returns:
            销量数据列表
        """
        self.logger.info(f"开始抓取 {year}年{month}月 数据")
        
        results = []
        
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(
                user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
            )
            page = await context.new_page()
            
            try:
                # 访问销量页面
                await page.goto(self.BASE_URL, wait_until="networkidle")
                await asyncio.sleep(2)  # 等待页面渲染
                
                # 选择年月
                await self._select_date(page, year, month)
                
                # 获取数据
                data = await self._extract_data(page)
                results.extend(data)
                
                self.logger.info(f"成功抓取 {len(results)} 条数据")
                
            except Exception as e:
                self.logger.error(f"抓取失败: {e}")
                raise
            finally:
                await browser.close()
        
        return results
    
    async def _select_date(self, page, year: int, month: int):
        """选择年月"""
        # 点击日期选择器
        await page.click("[data-testid='date-picker']")
        await asyncio.sleep(0.5)
        
        # 选择年份
        year_selector = f"text={year}"
        if await page.is_visible(year_selector):
            await page.click(year_selector)
        
        # 选择月份
        month_selector = f"text={month}月"
        if await page.is_visible(month_selector):
            await page.click(month_selector)
        
        await asyncio.sleep(1)  # 等待数据刷新
    
    async def _extract_data(self, page) -> List[Dict]:
        """提取页面数据"""
        content = await page.content()
        soup = BeautifulSoup(content, 'html.parser')
        
        results = []
        
        # 查找数据表格或列表
        # 注意：实际选择器需要根据页面结构调整
        rows = soup.select('.sales-table tr, .sales-list-item')
        
        for row in rows:
            try:
                data = self._parse_row(row)
                if data:
                    results.append(data)
            except Exception as e:
                self.logger.warning(f"解析行数据失败: {e}")
                continue
        
        return results
    
    def _parse_row(self, row) -> Optional[Dict]:
        """解析单行数据"""
        # 示例解析逻辑，需要根据实际页面调整
        try:
            # 提取排名
            rank_elem = row.select_one('.rank, .index')
            rank = int(rank_elem.text.strip()) if rank_elem else None
            
            # 提取品牌
            brand_elem = row.select_one('.brand, .brand-name')
            brand = brand_elem.text.strip() if brand_elem else None
            
            # 提取车型
            model_elem = row.select_one('.model, .car-name')
            model = model_elem.text.strip() if model_elem else None
            
            # 提取销量
            sales_elem = row.select_one('.sales, .sales-count')
            sales_text = sales_elem.text.strip() if sales_elem else "0"
            sales = self._parse_number(sales_text)
            
            # 提取价格
            price_elem = row.select_one('.price, .guide-price')
            price_text = price_elem.text.strip() if price_elem else None
            price_min, price_max = self._parse_price(price_text)
            
            return {
                "rank": rank,
                "brand": brand,
                "model": model,
                "sales_volume": sales,
                "price_min": price_min,
                "price_max": price_max,
                "source": "dongchedi",
            }
        except Exception as e:
            self.logger.warning(f"解析行失败: {e}")
            return None
    
    def _parse_number(self, text: str) -> int:
        """解析数字（处理万、千等单位）"""
        text = text.replace(",", "").replace(" ", "")
        
        if "万" in text:
            num = float(text.replace("万", ""))
            return int(num * 10000)
        
        match = re.search(r'(\d+)', text)
        return int(match.group(1)) if match else 0
    
    def _parse_price(self, text: str) -> tuple:
        """解析价格区间"""
        if not text:
            return None, None
        
        # 匹配价格范围，如 "10.58-15.58万"
        match = re.search(r'(\d+\.?\d*)\s*-\s*(\d+\.?\d*)\s*万', text)
        if match:
            return float(match.group(1)), float(match.group(2))
        
        # 匹配单个价格
        match = re.search(r'(\d+\.?\d*)\s*万', text)
        if match:
            price = float(match.group(1))
            return price, price
        
        return None, None
    
    async def crawl_range(self, start_year: int, start_month: int, 
                          end_year: int, end_month: int) -> List[Dict]:
        """抓取时间范围数据"""
        results = []
        
        current = datetime(start_year, start_month, 1)
        end = datetime(end_year, end_month, 1)
        
        while current <= end:
            data = await self.crawl_monthly(current.year, current.month)
            results.extend(data)
            
            # 下一个月
            if current.month == 12:
                current = datetime(current.year + 1, 1, 1)
            else:
                current = datetime(current.year, current.month + 1, 1)
        
        return results


# 测试代码
if __name__ == "__main__":
    crawler = DongchediCrawler()
    
    # 抓取最近一个月数据
    now = datetime.now()
    last_month = now - timedelta(days=30)
    
    data = asyncio.run(crawler.crawl_monthly(last_month.year, last_month.month))
    print(f"抓取到 {len(data)} 条数据")
    print(json.dumps(data[:5], indent=2, ensure_ascii=False))
