# 前端项目结构

```
frontend/
├── public/                 # 静态资源
├── src/
│   ├── api/               # API 客户端
│   │   └── client.ts
│   ├── components/        # 组件
│   │   ├── common/        # 通用组件
│   │   ├── layout/        # 布局组件
│   │   ├── filters/       # 筛选器组件
│   │   └── charts/        # 图表组件
│   ├── hooks/             # 自定义 Hooks
│   ├── pages/             # 页面
│   │   ├── Home.tsx
│   │   ├── Workbench.tsx
│   │   ├── Login.tsx
│   │   └── AIAssistant.tsx
│   ├── stores/            # Zustand 状态
│   ├── styles/            # 样式
│   ├── types/             # TypeScript 类型
│   ├── utils/             # 工具函数
│   ├── App.tsx            # 根组件
│   ├── main.tsx           # 入口
│   └── index.css          # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── Dockerfile
```
