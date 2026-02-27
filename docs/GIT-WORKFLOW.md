# Git 分支策略

## 分支说明
- `main`: 生产分支，稳定版本
- `develop`: 开发分支，集成测试
- `feature/*`: 功能分支，从 develop 创建
- `hotfix/*`: 热修复分支，从 main 创建

## 工作流程
1. 从 develop 创建 feature 分支
2. 开发完成后提交 PR 到 develop
3. 代码审查通过后合并
4. 定期将 develop 合并到 main

## 提交规范
- `feat`: 新功能
- `fix`: 修复
- `docs`: 文档
- `style`: 格式调整
- `refactor`: 重构
- `test`: 测试
- `chore`: 构建/工具

示例: `feat: add user login API`
