---
title: 第一篇本地博客文章
date: 2026-12-03
description: 展示本地 Markdown 文章的 Frontmatter 格式与写作方式。
tags:
  - 博客
  - VitePress
---

# 第一篇本地博客文章

欢迎来到全新的本地 Markdown 博客。

## 如何新增文章

直接在 `docs/posts/` 目录下新建 `.md` 文件，并在顶部添加 Frontmatter 元数据：

```yaml
---
title: 文章标题
date: 2026-12-03
description: 一句话摘要
tags:
  - 标签一
  - 标签二
draft: false # 设为 true 时不会在列表中展示
---
```

保存后，文章会自动出现在「文章」归档页中，并支持按标签筛选与站内全文搜索。
