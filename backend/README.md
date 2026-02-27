# 后端 API 结构

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI 入口
│   ├── core/                # 核心配置
│   │   ├── __init__.py
│   │   ├── config.py        # 配置管理
│   │   ├── security.py      # 安全工具
│   │   └── logging.py       # 日志配置
│   ├── api/                 # API 层
│   │   ├── __init__.py
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── router.py    # 路由聚合
│   │       └── endpoints/   # 接口实现
│   │           ├── __init__.py
│   │           ├── auth.py
│   │           ├── users.py
│   │           ├── data.py
│   │           ├── charts.py
│   │           ├── projects.py
│   │           ├── export.py
│   │           └── ai.py
│   ├── models/              # 数据模型
│   │   └── __init__.py
│   ├── schemas/             # Pydantic 模型
│   │   └── __init__.py
│   ├── services/            # 业务逻辑
│   │   └── __init__.py
│   └── utils/               # 工具函数
│       └── __init__.py
├── database/                # 数据库相关
│   ├── models.py
│   ├── init.sql
│   └── requirements.txt
├── requirements.txt
└── Dockerfile
```
