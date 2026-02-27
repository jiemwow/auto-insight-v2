"""
Celery 任务配置
"""
from celery import Celery
from celery.schedules import crontab

# 创建 Celery 应用
app = Celery('auto_insight')

# 配置
app.conf.update(
    broker_url='redis://localhost:6379/0',
    result_backend='redis://localhost:6379/0',
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='Asia/Shanghai',
    enable_utc=True,
    task_track_started=True,
    task_time_limit=3600,  # 1小时超时
    worker_prefetch_multiplier=1,
)

# 定时任务
app.conf.beat_schedule = {
    'monthly-data-sync': {
        'task': 'crawler.tasks.sync_monthly_data',
        'schedule': crontab(day_of_month=15, hour=2, minute=0),
        'args': (),  # 自动获取上个月
    },
}

# 自动发现任务
app.autodiscover_tasks(['crawler'])
