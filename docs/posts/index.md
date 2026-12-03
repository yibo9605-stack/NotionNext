---
title: 文章
aside: false
---

<script setup>
import { data as posts } from '../.vitepress/data/posts.data.mts'
</script>

# 文章

这里收录所有的长文与技术记录。

<ContentList :items="posts" empty-text="还没有发布文章。" />
