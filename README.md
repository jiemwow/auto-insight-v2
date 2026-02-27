# 智能汽车数据洞察平台

## 项目简介
为智能汽车解决方案销售团队提供专业的市场数据洞察与可视化分析工具。

## 技术栈
- **前端**: React 18 + TypeScript + Tailwind CSS + Ant Design + ECharts
- **后端**: Python 3.11 + FastAPI + SQLAlchemy + PostgreSQL
- **爬虫**: Playwright + BeautifulSoup + Celery
- **部署**: Docker + 华为云

## 项目结构
```
auto-insight-v2/
├── backend/          # FastAPI 后端
├── frontend/         # React 前端
├── docs/             # 文档
├── scripts/          # 脚本工具
└── .github/          # GitHub Actions
```

## 开发文档
- [PRD v1.0](docs/PRD-v1.0.md)
- [架构设计](docs/ARCHITECTURE-v1.0.md)
- [User Stories](docs/USER-STORIES-v1.0.md)

## 快速开始

### 后端
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 前端
```bash
cd frontend
npm install
npm run dev
```

## 许可证
MIT
