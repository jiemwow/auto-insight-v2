# 华为云部署指南

## 资源清单

| 资源 | 规格 | 数量 | 预估费用/月 |
|------|------|------|-------------|
| ECS 云服务器 | 4核8G | 2台 | ¥800 |
| RDS PostgreSQL | 4核8G | 1主1从 | ¥1200 |
| DCS Redis | 2G | 1 | ¥200 |
| OBS 对象存储 | 标准存储 | - | ¥50 |
| ELB 负载均衡 | 标准型 | 1 | ¥100 |
| CDN | 流量包 | - | ¥100 |
| **总计** | | | **¥2450** |

## 部署步骤

### 1. 创建 VPC 网络
```bash
# 创建 VPC
hwcloud vpc create --name auto-insight-vpc --cidr 192.168.0.0/16

# 创建子网
hwcloud subnet create --name auto-insight-subnet --vpc-id <vpc-id> --cidr 192.168.1.0/24
```

### 2. 创建 RDS PostgreSQL
```bash
# 创建实例
hwcloud rds create \
  --name auto-insight-db \
  --engine PostgreSQL \
  --version 15 \
  --spec 4C8G \
  --storage 100 \
  --vpc-id <vpc-id> \
  --subnet-id <subnet-id>
```

### 3. 创建 DCS Redis
```bash
hwcloud dcs create \
  --name auto-insight-redis \
  --engine Redis \
  --version 6 \
  --capacity 2 \
  --vpc-id <vpc-id>
```

### 4. 创建 ECS 服务器
```bash
# 创建 API 服务器
hwcloud ecs create \
  --name auto-insight-api \
  --image Ubuntu-22.04 \
  --flavor s6.xlarge.2 \
  --vpc-id <vpc-id> \
  --subnet-id <subnet-id>

# 创建 Worker 服务器
hwcloud ecs create \
  --name auto-insight-worker \
  --image Ubuntu-22.04 \
  --flavor s6.xlarge.2 \
  --vpc-id <vpc-id> \
  --subnet-id <subnet-id>
```

### 5. 配置安全组
- 开放 80/443 (HTTP/HTTPS)
- 开放 8000 (API)
- 开放 22 (SSH，限制 IP)

### 6. 部署应用
```bash
# 登录服务器
ssh ubuntu@<ecs-ip>

# 安装 Docker
curl -fsSL https://get.docker.com | sh

# 克隆代码
git clone <repo-url>
cd auto-insight-v2

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 启动服务
docker-compose up -d
```

### 7. 配置 ELB
- 创建负载均衡器
- 添加后端服务器组
- 配置健康检查
- 绑定域名

### 8. 配置 CDN
- 添加加速域名
- 配置缓存规则
- 绑定 CNAME

## 监控配置

### 云监控
- CPU 使用率 > 80% 告警
- 内存使用率 > 80% 告警
- 磁盘使用率 > 85% 告警

### 日志服务
- 接入华为云 LTS
- 配置日志采集
- 设置告警规则
