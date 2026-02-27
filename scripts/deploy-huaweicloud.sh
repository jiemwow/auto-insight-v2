#!/bin/bash
# 华为云一键部署脚本
# 使用方法: chmod +x deploy-huaweicloud.sh && ./deploy-huaweicloud.sh

set -e

echo "========================================"
echo "智能汽车数据洞察平台 - 华为云部署脚本"
echo "========================================"

# 配置变量（请修改为你的实际值）
REGION="cn-north-4"  # 北京四
VPC_NAME="auto-insight-vpc"
VPC_CIDR="192.168.0.0/16"
SUBNET_NAME="auto-insight-subnet"
SUBNET_CIDR="192.168.1.0/24"
SECURITY_GROUP_NAME="auto-insight-sg"

ECS_NAME_API="auto-insight-api"
ECS_NAME_WORKER="auto-insight-worker"
ECS_FLAVOR="s6.xlarge.2"  # 4核8G
ECS_IMAGE="Ubuntu 22.04 server 64bit"

RDS_NAME="auto-insight-db"
RDS_PASSWORD="YourStrongPassword123!"  # 请修改

DCS_NAME="auto-insight-redis"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查华为云 CLI
if ! command -v hcloud &> /dev/null; then
    echo -e "${RED}错误: 未安装华为云 CLI${NC}"
    echo "请先安装: https://support.huaweicloud.com/devg-cli/cli_02_0003.html"
    exit 1
fi

# 检查登录状态
if ! hcloud iam users show &> /dev/null; then
    echo -e "${RED}错误: 未登录华为云 CLI${NC}"
    echo "请先执行: hcloud configure"
    exit 1
fi

echo -e "${GREEN}✓ 华为云 CLI 已配置${NC}"

# ============================================
# 步骤 1: 创建 VPC
# ============================================
echo ""
echo "步骤 1: 创建 VPC 网络..."

VPC_ID=$(hcloud vpc list --name "$VPC_NAME" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$VPC_ID" ]; then
    VPC_ID=$(hcloud vpc create \
        --name "$VPC_NAME" \
        --cidr "$VPC_CIDR" \
        --region "$REGION" \
        -o json | jq -r '.id')
    echo -e "${GREEN}✓ VPC 创建成功: $VPC_ID${NC}"
else
    echo -e "${YELLOW}⚠ VPC 已存在: $VPC_ID${NC}"
fi

# ============================================
# 步骤 2: 创建子网
# ============================================
echo ""
echo "步骤 2: 创建子网..."

SUBNET_ID=$(hcloud vpc subnet list --vpc-id "$VPC_ID" --name "$SUBNET_NAME" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$SUBNET_ID" ]; then
    SUBNET_ID=$(hcloud vpc subnet create \
        --vpc-id "$VPC_ID" \
        --name "$SUBNET_NAME" \
        --cidr "$SUBNET_CIDR" \
        --gateway-ip "192.168.1.1" \
        --region "$REGION" \
        -o json | jq -r '.id')
    echo -e "${GREEN}✓ 子网创建成功: $SUBNET_ID${NC}"
else
    echo -e "${YELLOW}⚠ 子网已存在: $SUBNET_ID${NC}"
fi

# ============================================
# 步骤 3: 创建安全组
# ============================================
echo ""
echo "步骤 3: 创建安全组..."

SG_ID=$(hcloud vpc security-group list --name "$SECURITY_GROUP_NAME" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$SG_ID" ]; then
    SG_ID=$(hcloud vpc security-group create \
        --name "$SECURITY_GROUP_NAME" \
        --vpc-id "$VPC_ID" \
        --region "$REGION" \
        -o json | jq -r '.id')
    
    # 添加安全组规则
    hcloud vpc security-group rule create \
        --security-group-id "$SG_ID" \
        --direction ingress \
        --protocol tcp \
        --port 22 \
        --remote-ip "0.0.0.0/0"
    
    hcloud vpc security-group rule create \
        --security-group-id "$SG_ID" \
        --direction ingress \
        --protocol tcp \
        --port 80 \
        --remote-ip "0.0.0.0/0"
    
    hcloud vpc security-group rule create \
        --security-group-id "$SG_ID" \
        --direction ingress \
        --protocol tcp \
        --port 443 \
        --remote-ip "0.0.0.0/0"
    
    hcloud vpc security-group rule create \
        --security-group-id "$SG_ID" \
        --direction ingress \
        --protocol tcp \
        --port 8000 \
        --remote-ip "0.0.0.0/0"
    
    echo -e "${GREEN}✓ 安全组创建成功: $SG_ID${NC}"
else
    echo -e "${YELLOW}⚠ 安全组已存在: $SG_ID${NC}"
fi

# ============================================
# 步骤 4: 创建 RDS PostgreSQL
# ============================================
echo ""
echo "步骤 4: 创建 RDS PostgreSQL..."

RDS_ID=$(hcloud rds instance list --name "$RDS_NAME" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$RDS_ID" ]; then
    echo "正在创建 RDS (约 10-15 分钟)..."
    RDS_ID=$(hcloud rds instance create \
        --name "$RDS_NAME" \
        --engine PostgreSQL \
        --engine-version "15" \
        --instance-type "ha" \
        --flavor-ref "rds.pg.c6.large.2" \
        --storage-type "ULTRAHIGH" \
        --storage-size 100 \
        --vpc-id "$VPC_ID" \
        --subnet-id "$SUBNET_ID" \
        --security-group-id "$SG_ID" \
        --password "$RDS_PASSWORD" \
        --region "$REGION" \
        -o json | jq -r '.id')
    
    echo -e "${GREEN}✓ RDS 创建成功: $RDS_ID${NC}"
else
    echo -e "${YELLOW}⚠ RDS 已存在: $RDS_ID${NC}"
fi

# 获取 RDS 连接地址
RDS_ADDRESS=$(hcloud rds instance show --id "$RDS_ID" -o json | jq -r '.addresses[0].ip')
echo "RDS 连接地址: $RDS_ADDRESS"

# ============================================
# 步骤 5: 创建 DCS Redis
# ============================================
echo ""
echo "步骤 5: 创建 DCS Redis..."

DCS_ID=$(hcloud dcs instance list --name "$DCS_NAME" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$DCS_ID" ]; then
    DCS_ID=$(hcloud dcs instance create \
        --name "$DCS_NAME" \
        --engine Redis \
        --engine-version "6.0" \
        --capacity 2 \
        --vpc-id "$VPC_ID" \
        --subnet-id "$SUBNET_ID" \
        --security-group-id "$SG_ID" \
        --region "$REGION" \
        -o json | jq -r '.id')
    
    echo -e "${GREEN}✓ DCS 创建成功: $DCS_ID${NC}"
else
    echo -e "${YELLOW}⚠ DCS 已存在: $DCS_ID${NC}"
fi

# 获取 Redis 连接地址
DCS_ADDRESS=$(hcloud dcs instance show --id "$DCS_ID" -o json | jq -r '.ip')
echo "Redis 连接地址: $DCS_ADDRESS"

# ============================================
# 步骤 6: 创建 ECS (API 服务器)
# ============================================
echo ""
echo "步骤 6: 创建 ECS API 服务器..."

ECS_API_ID=$(hcloud ecs server list --name "$ECS_NAME_API" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$ECS_API_ID" ]; then
    # 获取镜像 ID
    IMAGE_ID=$(hcloud ims image list --os-type "Linux" --name "$ECS_IMAGE" -c id -o json | jq -r '.[0].id')
    
    ECS_API_ID=$(hcloud ecs server create \
        --name "$ECS_NAME_API" \
        --flavor-ref "$ECS_FLAVOR" \
        --image-id "$IMAGE_ID" \
        --vpc-id "$VPC_ID" \
        --subnet-id "$SUBNET_ID" \
        --security-group-id "$SG_ID" \
        --key-name "your-key-pair-name" \
        --region "$REGION" \
        -o json | jq -r '.id')
    
    echo -e "${GREEN}✓ ECS API 创建成功: $ECS_API_ID${NC}"
else
    echo -e "${YELLOW}⚠ ECS API 已存在: $ECS_API_ID${NC}"
fi

# ============================================
# 步骤 7: 创建 ECS (Worker 服务器)
# ============================================
echo ""
echo "步骤 7: 创建 ECS Worker 服务器..."

ECS_WORKER_ID=$(hcloud ecs server list --name "$ECS_NAME_WORKER" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$ECS_WORKER_ID" ]; then
    ECS_WORKER_ID=$(hcloud ecs server create \
        --name "$ECS_NAME_WORKER" \
        --flavor-ref "$ECS_FLAVOR" \
        --image-id "$IMAGE_ID" \
        --vpc-id "$VPC_ID" \
        --subnet-id "$SUBNET_ID" \
        --security-group-id "$SG_ID" \
        --key-name "your-key-pair-name" \
        --region "$REGION" \
        -o json | jq -r '.id')
    
    echo -e "${GREEN}✓ ECS Worker 创建成功: $ECS_WORKER_ID${NC}"
else
    echo -e "${YELLOW}⚠ ECS Worker 已存在: $ECS_WORKER_ID${NC}"
fi

# ============================================
# 步骤 8: 绑定弹性公网 IP
# ============================================
echo ""
echo "步骤 8: 绑定弹性公网 IP..."

# 为 API 服务器绑定 EIP
EIP_API=$(hcloud vpc eip list --port-id "$ECS_API_ID" -c id -o json | jq -r '.[0].id // empty')

if [ -z "$EIP_API" ]; then
    EIP_API=$(hcloud vpc eip create \
        --bandwidth-size 5 \
        --region "$REGION" \
        -o json | jq -r '.id')
    
    hcloud vpc eip associate \
        --id "$EIP_API" \
        --port-id "$ECS_API_ID"
    
    echo -e "${GREEN}✓ EIP 绑定成功${NC}"
fi

EIP_API_ADDRESS=$(hcloud vpc eip show --id "$EIP_API" -o json | jq -r '.public_ip_address')
echo "API 服务器公网 IP: $EIP_API_ADDRESS"

# ============================================
# 部署完成
# ============================================
echo ""
echo "========================================"
echo -e "${GREEN}华为云资源创建完成！${NC}"
echo "========================================"
echo ""
echo "资源清单:"
echo "  VPC ID: $VPC_ID"
echo "  RDS ID: $RDS_ID"
echo "  DCS ID: $DCS_ID"
echo "  ECS API ID: $ECS_API_ID"
echo "  ECS Worker ID: $ECS_WORKER_ID"
echo ""
echo "连接信息:"
echo "  RDS 地址: $RDS_ADDRESS"
echo "  Redis 地址: $DCS_ADDRESS"
echo "  API 公网 IP: $EIP_API_ADDRESS"
echo ""
echo "下一步:"
echo "  1. 修改 .env 文件中的数据库连接信息"
echo "  2. 执行 ./install-docker.sh 在服务器上安装 Docker"
echo "  3. 执行 ./deploy-app.sh 部署应用"
echo ""
