# 爬虫模块

## 结构

```
crawler/
├── __init__.py
├── celery_app.py      # Celery 配置
├── tasks.py           # 爬虫任务
├── dongchedi.py       # 懂车帝爬虫
├── autohome.py        # 汽车之家爬虫
├── cleaner.py         # 数据清洗
└── requirements.txt   # 依赖
```

## 使用

### 启动 Worker
```bash
cd backend
celery -A crawler.celery_app worker --loglevel=info
```

### 启动定时任务调度器
```bash
celery -A crawler.celery_app beat --loglevel=info
```

### 手动触发任务
```python
from crawler.tasks import crawl_dongchedi_monthly

# 异步执行
task = crawl_dongchedi_monthly.delay(2024, 1)

# 获取结果
result = task.get(timeout=300)
```

## 定时任务

- **月度数据同步**: 每月 15 号凌晨 2 点
- **自动获取**: 上个月的数据
