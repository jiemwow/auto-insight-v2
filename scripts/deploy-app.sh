#!/bin/bash
# 部署应用到华为云 ECS

set -e

echo "========================================"
echo "部署应用到华为云"
echo "========================================"

# 配置（根据你的实际环境修改）
APP_DIR="/opt/auto-insight"
GIT_REPO="https://github.com/yourusername/auto-insight-v2.git"

# 创建应用目录
sudo mkdir -p $APP_DIR
sudo chown $USER:$USER $APP_DIR

# 克隆代码
if [ -d "$APP_DIR/.git" ]; then
    echo "更新代码..."
    cd $APP_DIR
    git pull
else
    echo "克隆代码..."
    git clone $GIT_REPO $APP_DIR
    cd $APP_DIR
fi

# 创建环境变量文件
echo "配置环境变量..."
cat > .env << EOF
# 数据库配置（修改为你的 RDS 地址）
DATABASE_URL=postgresql+asyncpg://root:YourStrongPassword123!@your-rds-address:5432/auto_insight_v2

# Redis 配置（修改为你的 DCS 地址）
REDIS_URL=redis://your-dcs-address:6379/0

# 安全密钥（生成随机字符串）
SECRET_KEY=$(openssl rand -hex 32)

# 其他配置
DEBUG=false
EOF

echo "环境变量文件已创建，请编辑 .env 文件修改数据库连接信息"

# 启动服务
echo "启动服务..."
docker-compose pull
docker-compose up -d

# 等待服务启动
echo "等待服务启动..."
sleep 10

# 检查服务状态
echo ""
echo "服务状态:"
docker-compose ps

echo ""
echo "========================================"
echo "部署完成！"
echo "========================================"
echo ""
echo "访问地址:"
echo "  前端: http://$(curl -s ifconfig.me)"
echo "  API: http://$(curl -s ifconfig.me):8000"
echo "  API 文档: http://$(curl -s ifconfig.me):8000/docs"
echo ""
echo "查看日志:"
echo "  docker-compose logs -f"
echo ""
