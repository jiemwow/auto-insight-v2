# 华为云部署指南

## 前置要求

1. **华为云账号** - 已注册并完成实名认证
2. **华为云 CLI** - 已安装并配置
   ```bash
   # 安装 CLI
   pip install huaweicloudsdk
   
   # 配置凭证
   hcloud configure
   ```
3. **SSH 密钥对** - 用于登录 ECS
   ```bash
   # 在华为云控制台创建密钥对，下载私钥
   ```

## 快速部署步骤

### 步骤 1: 创建云资源

```bash
cd scripts
chmod +x deploy-huaweicloud.sh
./deploy-huaweicloud.sh
```

此脚本会自动创建：
- VPC 网络和子网
- 安全组（开放 22/80/443/8000 端口）
- RDS PostgreSQL 数据库
- DCS Redis 缓存
- 2 台 ECS 云服务器
- 弹性公网 IP

**耗时**: 约 15-20 分钟

### 步骤 2: 配置数据库

1. 登录华为云控制台
2. 进入 RDS 管理页面
3. 找到创建的实例，点击"登录数据库"
4. 执行初始化 SQL:
   ```sql
   CREATE DATABASE auto_insight_v2;
   ```

### 步骤 3: 登录 ECS 安装 Docker

```bash
# SSH 登录 API 服务器
ssh -i your-key.pem ubuntu@<EIP_ADDRESS>

# 安装 Docker
curl -fsSL https://raw.githubusercontent.com/yourrepo/auto-insight-v2/main/scripts/install-docker.sh | bash

# 退出并重新登录
exit
ssh -i your-key.pem ubuntu@<EIP_ADDRESS>
```

### 步骤 4: 部署应用

```bash
# 在 ECS 上执行
curl -fsSL https://raw.githubusercontent.com/yourrepo/auto-insight-v2/main/scripts/deploy-app.sh | bash
```

### 步骤 5: 配置 Nginx 反向代理（可选）

```bash
# 在 ECS 上安装 Nginx
sudo apt-get install -y nginx

# 配置反向代理
sudo tee /etc/nginx/sites-available/auto-insight << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/auto-insight /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 验证部署

1. **访问前端**: http://<EIP_ADDRESS>
2. **访问 API**: http://<EIP_ADDRESS>:8000
3. **查看 API 文档**: http://<EIP_ADDRESS>:8000/docs
4. **健康检查**: http://<EIP_ADDRESS>:8000/health

## 运维命令

```bash
# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f api
docker-compose logs -f worker

# 重启服务
docker-compose restart

# 更新代码
git pull
docker-compose up -d --build

# 备份数据库
docker-compose exec db pg_dump -U postgres auto_insight_v2 > backup.sql
```

## 费用预估

| 资源 | 规格 | 月费用 |
|------|------|--------|
| ECS x2 | 4核8G | ~¥800 |
| RDS | 4核8G 主从 | ~¥1200 |
| DCS | 2G | ~¥200 |
| 公网带宽 | 5Mbps | ~¥100 |
| **总计** | | **~¥2300/月** |

## 故障排查

### 服务无法启动
```bash
# 查看详细日志
docker-compose logs --tail=100 api
```

### 数据库连接失败
```bash
# 检查网络连通性
telnet <RDS_ADDRESS> 5432

# 检查安全组规则
# 确保 ECS 安全组可以访问 RDS
```

### 前端无法访问 API
```bash
# 检查 CORS 配置
# 修改 backend/app/core/config.py 中的 CORS_ORIGINS
```

## 安全建议

1. **修改默认密码** - RDS、Redis 使用强密码
2. **配置 HTTPS** - 使用华为云 SSL 证书
3. **限制 SSH 访问** - 安全组只开放特定 IP
4. **定期备份** - 配置自动备份策略
5. **监控告警** - 配置云监控告警规则
