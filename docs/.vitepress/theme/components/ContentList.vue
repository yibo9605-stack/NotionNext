<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ContentItem } from '../../data/posts.data.mts'

const props = defineProps<{
  items: ContentItem[]
  emptyText?: string
}>()

const activeTag = ref<string>('')

const allTags = computed(() => {
  const set = new Set<string>()
  for (const item of props.items) {
    for (const tag of item.tags) {
      set.add(tag)
    }
  }
  return Array.from(set)
})

const filteredItems = computed(() => {
  if (!activeTag.value) return props.items
  return props.items.filter((item) => item.tags.includes(activeTag.value))
})
</script>

<template>
  <div class="content-list">
    <div v-if="allTags.length > 0" class="tag-bar">
      <button
        type="button"
        class="tag-btn"
        :class="{ active: activeTag === '' }"
        @click="activeTag = ''"
      >
        全部
      </button>
      <button
        v-for="tag in allTags"
        :key="tag"
        type="button"
        class="tag-btn"
        :class="{ active: activeTag === tag }"
        @click="activeTag = activeTag === tag ? '' : tag"
      >
        {{ tag }}
      </button>
    </div>

    <ul v-if="filteredItems.length > 0" class="item-list">
      <li v-for="item in filteredItems" :key="item.url" class="item-row">
        <a :href="item.url" class="item-link">
          <div class="item-header">
            <span class="item-title">{{ item.title }}</span>
            <time v-if="item.date" class="item-date">{{ item.date }}</time>
          </div>
          <p v-if="item.description" class="item-desc">{{ item.description }}</p>
        </a>
        <div v-if="item.tags.length > 0" class="item-tags">
          <span v-for="tag in item.tags" :key="tag" class="item-tag">#{{ tag }}</span>
        </div>
      </li>
    </ul>

    <p v-else class="empty-tip">{{ emptyText || '暂无内容' }}</p>
  </div>
</template>

<style scoped>
.content-list {
  margin-top: 1.25rem;
}

.tag-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.tag-btn {
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tag-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.tag-btn.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
}

.item-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.item-row {
  padding: 1rem 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.item-link {
  display: block;
  text-decoration: none;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
}

.item-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  transition: color 0.2s ease;
}

.item-link:hover .item-title {
  color: var(--vp-c-brand-1);
}

.item-date {
  flex-shrink: 0;
  font-size: 0.85rem;
  color: var(--vp-c-text-3);
}

.item-desc {
  margin: 0.4rem 0 0;
  font-size: 0.92rem;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.item-tag {
  font-size: 0.8rem;
  color: var(--vp-c-text-3);
}

.empty-tip {
  color: var(--vp-c-text-3);
  font-size: 0.95rem;
}
</style>
