# My Blog

基于 [VitePress](https://vitepress.dev/) 搭建的纯本地 Markdown 个人博客（不依赖 Notion 或任何外部 CMS）。

## 目录结构

```text
docs/
├── .vitepress/
│   ├── config.mts              # 站点配置
│   ├── data/                   # 构建期自动扫描文章与随笔的数据加载器
│   └── theme/                  # 主题与样式扩展入口
├── posts/                      # 文章目录（新增 .md 自动归档）
├── essays/                     # 随笔目录（新增 .md 自动归档）
├── public/                     # 静态资源目录
├── index.md                    # 首页
└── about.md                    # 关于页
```

## 常用命令

```bash
# 安装依赖
npm install

# 本地开发预览
npm run dev

# 静态站点构建（输出到 docs/.vitepress/dist）
npm run build

# 预览静态构建产物
npm run preview
```
