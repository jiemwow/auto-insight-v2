# 快速开始

## 环境要求
- Docker 20.10+
- Docker Compose 2.0+
- Git

## 本地开发

### 1. 克隆项目
```bash
git clone <repo-url>
cd auto-insight-v2
```

### 2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，设置数据库密码等
```

### 3. 启动服务
```bash
docker-compose up -d
```

### 4. 访问服务
- 前端: http://localhost
- API: http://localhost:8000
- API 文档: http://localhost:8000/docs

### 5. 查看日志
```bash
# 所有服务
docker-compose logs -f

# 特定服务
docker-compose logs -f api
docker-compose logs -f worker
```

### 6. 停止服务
```bash
docker-compose down
```

## 数据初始化

### 创建数据库表
```bash
docker-compose exec api alembic upgrade head
```

### 手动触发数据抓取
```bash
# 进入 Worker 容器
docker-compose exec worker bash

# 执行抓取
python -c "from crawler.tasks import sync_monthly_data; sync_monthly_data()"
```

## 生产部署

参见 [华为云部署指南](docs/HUAWEI-CLOUD-DEPLOY.md)
