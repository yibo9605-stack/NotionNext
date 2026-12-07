---
title: 文章
aside: false
---

<script setup>
import { data as posts } from '../.vitepress/data/posts.data.mts'
</script>

# 文章

这里收录所有的长文、技术记录与阶段性思考。在 `docs/posts/` 目录新建 Markdown 文件即可自动归档。

<ContentList :items="posts" accent="pri" empty-text="还没有发布文章。" />
