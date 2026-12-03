---
title: 随笔
aside: false
---

<script setup>
import { data as essays } from '../.vitepress/data/essays.data.mts'
</script>

# 随笔

这里收录简短的日常记录与思考片段。

<ContentList :items="essays" empty-text="还没有发布随笔。" />
