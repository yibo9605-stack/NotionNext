<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ContentItem } from '../../data/posts.data.mts'
import { triggerSakugaFromElement } from '../utils/sakugaFx'

const props = defineProps<{
  items: ContentItem[]
  emptyText?: string
  accent?: 'pri' | 'acc'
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

function handleSelectTag(tag: string, event: MouseEvent) {
  activeTag.value = activeTag.value === tag ? '' : tag
  const target = event.currentTarget as HTMLElement | null
  triggerSakugaFromElement(target, 'sparkle', activeTag.value ? `#${activeTag.value}` : 'ALL!')
}
</script>

<template>
  <div class="sk-archive">
    <div v-if="allTags.length > 0" class="sk-tag-bar">
      <button
        type="button"
        class="sk-pill"
        :class="{ active: activeTag === '' }"
        @click="handleSelectTag('', $event)"
      >
        全部 ({{ items.length }})
      </button>
      <button
        v-for="tag in allTags"
        :key="tag"
        type="button"
        class="sk-pill"
        :class="{ active: activeTag === tag }"
        @click="handleSelectTag(tag, $event)"
      >
        #{{ tag }}
      </button>
    </div>

    <ul v-if="filteredItems.length > 0" class="sk-archive-list">
      <li v-for="item in filteredItems" :key="item.url" class="sk-archive-card">
        <a :href="item.url" class="sk-archive-link">
          <div class="sk-archive-top">
            <span class="sk-archive-title">{{ item.title }}</span>
            <time v-if="item.date" class="sk-archive-date">{{ item.date }}</time>
          </div>
          <p v-if="item.description" class="sk-archive-desc">{{ item.description }}</p>
          <div class="sk-archive-foot">
            <div class="sk-archive-tags">
              <span v-for="tag in item.tags" :key="tag" class="sk-archive-tag">
                #{{ tag }}
              </span>
            </div>
            <span class="sk-read-more" :class="{ 'is-acc': accent === 'acc' }">
              阅读 ↗
            </span>
          </div>
        </a>
      </li>
    </ul>

    <p v-else class="sk-empty-tip">{{ emptyText || '暂无内容' }}</p>
  </div>
</template>

<style scoped>
.sk-archive {
  margin-top: 1.5rem;
}

.sk-tag-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.35rem;
}

.sk-archive-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.sk-archive-card {
  border: var(--sk-border-thin);
  border-radius: var(--sk-radius-card);
  background: var(--sk-card);
  transition:
    border-color 0.2s ease,
    transform 0.22s var(--sk-spring),
    box-shadow 0.22s var(--sk-spring);
}

.sk-archive-card:hover {
  border-color: var(--sk-ink);
  transform: translate(-1px, -2px);
  box-shadow: var(--sk-shadow-offset-sm);
}

.sk-archive-link {
  display: block;
  padding: 1.15rem 1.35rem;
  text-decoration: none !important;
}

.sk-archive-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  flex-wrap: wrap;
}

.sk-archive-title {
  font-family: var(--sk-font-display);
  font-weight: 800;
  font-size: 1.12rem;
  color: var(--sk-ink);
  transition: color 0.18s ease;
}

.sk-archive-card:hover .sk-archive-title {
  color: var(--sk-pri);
}

.sk-archive-date {
  font-family: var(--vp-font-family-mono);
  font-size: 0.82rem;
  color: var(--sk-dim);
}

.sk-archive-desc {
  margin: 0.45rem 0 0;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--sk-dim);
}

.sk-archive-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.85rem;
  padding-top: 0.7rem;
  border-top: 1px solid var(--sk-line);
}

.sk-archive-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.sk-archive-tag {
  padding: 0.14rem 0.58rem;
  border-radius: 999px;
  background: var(--sk-soft-bg);
  color: var(--sk-dim);
  font-size: 0.76rem;
  font-weight: 600;
}

.sk-read-more {
  font-family: var(--sk-font-display);
  font-style: italic;
  font-weight: 800;
  font-size: 0.84rem;
  color: var(--sk-pri);
}

.sk-read-more.is-acc {
  color: var(--sk-acc);
}

.sk-empty-tip {
  color: var(--sk-dim);
  font-size: 0.95rem;
}
</style>
