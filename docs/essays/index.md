---
title: 随笔
aside: false
---

<script setup>
import { data as essays } from '../.vitepress/data/essays.data.mts'
</script>

# 随笔

这里收录更轻盈的日常碎片与随手记录。点进单篇随笔会切换为居中窄栏专注阅读排版。

<ContentList :items="essays" accent="acc" empty-text="还没有发布随笔。" />
