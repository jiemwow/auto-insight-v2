-- 数据库初始化脚本
-- 创建数据库
CREATE DATABASE auto_insight_v2;

-- 切换到新数据库
\c auto_insight_v2;

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- 用于模糊搜索
