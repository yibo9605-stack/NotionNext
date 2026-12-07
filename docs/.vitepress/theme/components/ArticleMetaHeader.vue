<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute } from 'vitepress'

const { frontmatter } = useData()
const route = useRoute()

const kind = computed<'post' | 'essay' | null>(() => {
  const path = route.path
  if (path.startsWith('/posts/') && path !== '/posts/' && path !== '/posts/index.html') {
    return 'post'
  }
  if (path.startsWith('/essays/') && path !== '/essays/' && path !== '/essays/index.html') {
    return 'essay'
  }
  return null
})

const formattedDate = computed(() => {
  const raw = frontmatter.value.date
  if (!raw) return ''
  const date = raw instanceof Date ? raw : new Date(String(raw))
  if (Number.isNaN(date.getTime())) return String(raw)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
})

const tags = computed<string[]>(() => {
  return Array.isArray(frontmatter.value.tags) ? frontmatter.value.tags : []
})
</script>

<template>
  <div v-if="kind" class="sk-article-meta">
    <div class="sk-meta-top">
      <a
        :href="kind === 'post' ? '/posts/' : '/essays/'"
        class="sk-kind-badge"
        :class="kind === 'essay' ? 'is-essay' : 'is-post'"
      >
        {{ kind === 'post' ? '文章' : '随笔' }}
        <span class="sk-kind-tag">&lt;{{ kind }}&gt;</span>
      </a>
      <time v-if="formattedDate" class="sk-meta-date">{{ formattedDate }}</time>
    </div>

    <div v-if="tags.length > 0" class="sk-meta-tags">
      <span v-for="tag in tags" :key="tag" class="sk-meta-tag">#{{ tag }}</span>
    </div>
  </div>
</template>

<style scoped>
.sk-article-meta {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1.1rem;
  border-bottom: var(--sk-border-thin);
}

.sk-meta-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.sk-kind-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.28rem 0.85rem;
  border: 2px solid var(--sk-ink);
  border-radius: 999px;
  background: var(--sk-card);
  color: var(--sk-ink);
  font-family: var(--sk-font-display);
  font-style: italic;
  font-weight: 800;
  font-size: 0.82rem;
  text-decoration: none;
  box-shadow: 2.5px 3px 0 var(--sk-soft);
  transition: transform 0.2s var(--sk-spring);
}

.sk-kind-badge.is-essay {
  box-shadow: 2.5px 3px 0 var(--sk-acc);
}

.sk-kind-badge:hover {
  transform: translateY(-1.5px);
}

.sk-kind-tag {
  font-family: var(--vp-font-family-mono);
  font-style: normal;
  font-weight: 500;
  font-size: 0.76rem;
  color: var(--sk-dim);
}

.sk-meta-date {
  font-family: var(--vp-font-family-mono);
  font-size: 0.84rem;
  color: var(--sk-dim);
}

.sk-meta-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.sk-meta-tag {
  padding: 0.16rem 0.62rem;
  border-radius: 999px;
  border: 1px solid var(--sk-line);
  background: var(--sk-soft-bg);
  color: var(--sk-dim);
  font-size: 0.78rem;
  font-weight: 600;
}
</style>
