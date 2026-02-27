"""
爬虫任务定义
"""
import asyncio
from datetime import datetime, timedelta
from celery import shared_task
from celery.exceptions import MaxRetriesExceededError
import structlog

from crawler.dongchedi import DongchediCrawler
from crawler.autohome import AutohomeCrawler
from crawler.cleaner import DataCleaner

logger = structlog.get_logger()

@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def crawl_dongchedi_monthly(self, year: int, month: int):
    """
    抓取懂车帝月度数据
    
    Args:
        year: 年份
        month: 月份
    """
    logger.info(f"开始任务: 抓取懂车帝 {year}年{month}月数据")
    
    try:
        crawler = DongchediCrawler()
        data = asyncio.run(crawler.crawl_monthly(year, month))
        
        # 数据清洗
        cleaner = DataCleaner()
        cleaned_data = cleaner.clean(data, year, month)
        
        logger.info(f"任务完成: 抓取到 {len(cleaned_data)} 条数据")
        return {
            "status": "success",
            "source": "dongchedi",
            "year": year,
            "month": month,
            "count": len(cleaned_data),
        }
        
    except Exception as e:
        logger.error(f"任务失败: {e}")
        
        # 重试
        try:
            self.retry(exc=e)
        except MaxRetriesExceededError:
            logger.error(f"任务重试次数用尽: {e}")
            return {
                "status": "failed",
                "source": "dongchedi",
                "year": year,
                "month": month,
                "error": str(e),
            }


@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def crawl_autohome_monthly(self, year: int, month: int):
    """抓取汽车之家月度数据"""
    logger.info(f"开始任务: 抓取汽车之家 {year}年{month}月数据")
    
    try:
        crawler = AutohomeCrawler()
        data = asyncio.run(crawler.crawl_monthly(year, month))
        
        cleaner = DataCleaner()
        cleaned_data = cleaner.clean(data, year, month)
        
        logger.info(f"任务完成: 抓取到 {len(cleaned_data)} 条数据")
        return {
            "status": "success",
            "source": "autohome",
            "year": year,
            "month": month,
            "count": len(cleaned_data),
        }
        
    except Exception as e:
        logger.error(f"任务失败: {e}")
        
        try:
            self.retry(exc=e)
        except MaxRetriesExceededError:
            return {
                "status": "failed",
                "source": "autohome",
                "year": year,
                "month": month,
                "error": str(e),
            }


@shared_task
def sync_monthly_data():
    """
    同步月度数据（定时任务）
    自动获取上个月的数据
    """
    # 计算上个月
    today = datetime.now()
    last_month = today - timedelta(days=today.day)
    year = last_month.year
    month = last_month.month
    
    logger.info(f"开始同步 {year}年{month}月 数据")
    
    # 并发执行多个爬虫
    tasks = [
        crawl_dongchedi_monthly.delay(year, month),
        crawl_autohome_monthly.delay(year, month),
    ]
    
    return {
        "status": "started",
        "year": year,
        "month": month,
        "tasks": [t.id for t in tasks],
    }


@shared_task
def test_crawler():
    """测试爬虫任务"""
    logger.info("测试爬虫任务")
    return {"status": "ok", "message": "Celery 工作正常"}
