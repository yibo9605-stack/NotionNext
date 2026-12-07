<script setup lang="ts">
import { computed, ref } from 'vue'
import { data as posts } from '../../data/posts.data.mts'
import { data as essays } from '../../data/essays.data.mts'
import {
  triggerSakugaFromElement,
  type SakugaPreset
} from '../utils/sakugaFx'

interface TimelineItem {
  kind: 'post' | 'essay'
  title: string
  url: string
  date: string
  description: string
  tags: string[]
}

const latestPost = computed(() => posts[0] || null)
const latestEssay = computed(() => essays[0] || null)

const allItems = computed<TimelineItem[]>(() => {
  const merged: TimelineItem[] = [
    ...posts.map((p) => ({ ...p, kind: 'post' as const })),
    ...essays.map((e) => ({ ...e, kind: 'essay' as const }))
  ]
  return merged.sort((a, b) => b.date.localeCompare(a.date))
})

const filterKind = ref<'all' | 'post' | 'essay'>('all')
const activeTag = ref('')

const topTags = computed(() => {
  const counts = new Map<string, number>()
  for (const item of allItems.value) {
    for (const tag of item.tags) {
      counts.set(tag, (counts.get(tag) || 0) + 1)
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag]) => tag)
})

const filteredTimeline = computed(() => {
  return allItems.value.filter((item) => {
    if (filterKind.value !== 'all' && item.kind !== filterKind.value) {
      return false
    }
    if (activeTag.value && !item.tags.includes(activeTag.value)) {
      return false
    }
    return true
  })
})

// 第 3 张卡片：可把玩的「12」Sakuga 互动玩具状态
const toyBtnRef = ref<HTMLButtonElement | null>(null)
const toyCombo = ref(0)
const toyMode = ref<'burst' | 'sparkle' | 'clap'>('burst')
const toySquash = ref(false)

const toyWords: Record<'burst' | 'sparkle' | 'clap', string[]> = {
  burst: ['砰!', 'BOOM!', 'ZAP!', '啪!', '12!'],
  sparkle: ['叮!', 'POP!', '闪!', 'SPARK!'],
  clap: ['NICE!', '绝赞!', '赞!', 'YES!']
}

function hitToy() {
  toyCombo.value += 1
  toySquash.value = false
  requestAnimationFrame(() => {
    toySquash.value = true
  })
  const pool = toyWords[toyMode.value]
  const word =
    toyCombo.value === 12
      ? '12 COMBO!'
      : toyCombo.value % 10 === 0
        ? `×${toyCombo.value} BOOM!`
        : pool[(toyCombo.value - 1) % pool.length]
  triggerSakugaFromElement(toyBtnRef.value, toyMode.value as SakugaPreset, word)
}

function selectToyMode(mode: 'burst' | 'sparkle' | 'clap', event: MouseEvent) {
  toyMode.value = mode
  const target = event.currentTarget as HTMLElement | null
  triggerSakugaFromElement(target, 'sparkle', mode === 'burst' ? '冲击!' : mode === 'sparkle' ? '星芒!' : '欢呼!')
}

function resetToy(event: MouseEvent) {
  toyCombo.value = 0
  const target = event.currentTarget as HTMLElement | null
  triggerSakugaFromElement(target, 'sparkle', 'RESET!')
}

function selectKind(kind: 'all' | 'post' | 'essay', event: MouseEvent) {
  filterKind.value = kind
  const target = event.currentTarget as HTMLElement | null
  triggerSakugaFromElement(target, 'sparkle', 'POP!')
}

function toggleTag(tag: string, event: MouseEvent) {
  activeTag.value = activeTag.value === tag ? '' : tag
  const target = event.currentTarget as HTMLElement | null
  triggerSakugaFromElement(target, 'sparkle', activeTag.value ? `#${tag}` : 'ALL!')
}
</script>

<template>
  <div class="sk-home">
    <!-- Sakuga 标志性左对齐紧凑介绍区 -->
    <header class="sk-hero">
      <div class="sk-hero-title-row">
        <h1 class="sk-hero-title sk-display">12</h1>
        <span class="sk-hero-chip">&lt;local-markdown-blog&gt;</span>
      </div>
      <p class="sk-hero-sub">
        脱离第三方平台，把文章、随笔与一点漫画作画感收进本地目录。浅色是干净白纸，暗黑是深靛午夜，点击控件随时释放一点中英文漫画特效。
      </p>
      <div class="sk-hero-links">
        <a href="/posts/" class="sk-pill">
          <span>全部文章 ({{ posts.length }})</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a href="/essays/" class="sk-pill">
          <span>随笔手记 ({{ essays.length }})</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a href="/about" class="sk-pill">
          <span>关于 12</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>

    <!-- 上半部：3 张 Sakuga 三段式大圆角精选/互动卡片 -->
    <section class="sk-gallery" aria-label="精选与互动卡片">
      <!-- 卡片 1：最新文章 -->
      <article class="sk-card">
        <div class="sk-card-head">
          <div class="sk-card-label">
            <span class="sk-card-name">最新文章</span>
            <span class="sk-card-tag">&lt;latest-post&gt;</span>
          </div>
          <p class="sk-card-hint">
            {{ latestPost ? latestPost.description || '点击卡片中央按钮开始阅读。' : '在 docs/posts/ 写下第一篇文章。' }}
          </p>
        </div>

        <div class="sk-card-stage">
          <template v-if="latestPost">
            <a :href="latestPost.url" class="sk-btn sk-stage-btn">
              {{ latestPost.title }}
            </a>
          </template>
          <span v-else class="sk-stage-empty">暂无文章</span>
        </div>

        <div class="sk-card-acts">
          <span v-if="latestPost?.date" class="sk-meta-pill">{{ latestPost.date }}</span>
          <span
            v-for="tag in (latestPost?.tags || []).slice(0, 2)"
            :key="tag"
            class="sk-meta-pill"
          >
            #{{ tag }}
          </span>
          <a v-if="latestPost" :href="latestPost.url" class="sk-pill sk-act-right">
            <span>阅读全文</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </article>

      <!-- 卡片 2：最新随笔 -->
      <article class="sk-card">
        <div class="sk-card-head">
          <div class="sk-card-label">
            <span class="sk-card-name">最新随笔</span>
            <span class="sk-card-tag">&lt;latest-essay&gt;</span>
          </div>
          <p class="sk-card-hint">
            {{ latestEssay ? latestEssay.description || '更轻盈的居中窄栏手记阅读体验。' : '在 docs/essays/ 记下第一篇随笔。' }}
          </p>
        </div>

        <div class="sk-card-stage">
          <template v-if="latestEssay">
            <a :href="latestEssay.url" class="sk-btn sk-btn--accent sk-stage-btn">
              {{ latestEssay.title }}
            </a>
          </template>
          <span v-else class="sk-stage-empty">暂无随笔</span>
        </div>

        <div class="sk-card-acts">
          <span v-if="latestEssay?.date" class="sk-meta-pill">{{ latestEssay.date }}</span>
          <span
            v-for="tag in (latestEssay?.tags || []).slice(0, 2)"
            :key="tag"
            class="sk-meta-pill"
          >
            #{{ tag }}
          </span>
          <a v-if="latestEssay" :href="latestEssay.url" class="sk-pill sk-act-right">
            <span>阅读随笔</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </article>

      <!-- 卡片 3：可把玩的「12」Sakuga 互动玩具 -->
      <article class="sk-card">
        <div class="sk-card-head">
          <div class="sk-card-label">
            <span class="sk-card-name">作画玩具</span>
            <span class="sk-card-tag">&lt;12-vfx&gt;</span>
          </div>
          <p class="sk-card-hint">点击按钮触发冲击帧与中/英文拟声词，试试连击到 12。</p>
        </div>

        <div class="sk-card-stage sk-toy-stage">
          <span v-if="toyCombo > 0" class="sk-combo-badge">
            COMBO ×{{ toyCombo }}
          </span>
          <button
            ref="toyBtnRef"
            type="button"
            class="sk-btn sk-toy-btn"
            :class="{
              'sk-btn--accent': toyMode === 'clap',
              'is-squashing': toySquash
            }"
            @animationend="toySquash = false"
            @click="hitToy"
          >
            <span>12 !</span>
          </button>
        </div>

        <div class="sk-card-acts">
          <button
            type="button"
            class="sk-pill"
            :class="{ active: toyMode === 'burst' }"
            @click="selectToyMode('burst', $event)"
          >
            冲击
          </button>
          <button
            type="button"
            class="sk-pill"
            :class="{ active: toyMode === 'sparkle' }"
            @click="selectToyMode('sparkle', $event)"
          >
            星芒
          </button>
          <button
            type="button"
            class="sk-pill"
            :class="{ active: toyMode === 'clap' }"
            @click="selectToyMode('clap', $event)"
          >
            欢呼
          </button>
          <button
            v-if="toyCombo > 0"
            type="button"
            class="sk-pill sk-act-right"
            @click="resetToy($event)"
          >
            重置
          </button>
        </div>
      </article>
    </section>

    <!-- 下半部：紧凑时间线列表 -->
    <section class="sk-timeline-section" aria-label="最新内容时间线">
      <div class="sk-section-head">
        <div class="sk-section-title-group">
          <h2 class="sk-section-title sk-display">时间线</h2>
          <span class="sk-card-tag">&lt;timeline&gt;</span>
        </div>

        <div class="sk-filter-row">
          <button
            type="button"
            class="sk-pill"
            :class="{ active: filterKind === 'all' }"
            @click="selectKind('all', $event)"
          >
            全部
          </button>
          <button
            type="button"
            class="sk-pill"
            :class="{ active: filterKind === 'post' }"
            @click="selectKind('post', $event)"
          >
            文章
          </button>
          <button
            type="button"
            class="sk-pill"
            :class="{ active: filterKind === 'essay' }"
            @click="selectKind('essay', $event)"
          >
            随笔
          </button>
        </div>
      </div>

      <div v-if="topTags.length > 0" class="sk-tag-filter-row">
        <button
          v-for="tag in topTags"
          :key="tag"
          type="button"
          class="sk-tag-chip"
          :class="{ active: activeTag === tag }"
          @click="toggleTag(tag, $event)"
        >
          #{{ tag }}
        </button>
      </div>

      <ul v-if="filteredTimeline.length > 0" class="sk-timeline-list">
        <li v-for="item in filteredTimeline" :key="item.url" class="sk-timeline-item">
          <a :href="item.url" class="sk-timeline-link">
            <time class="sk-tl-date">{{ item.date || '----' }}</time>

            <div class="sk-tl-main">
              <div class="sk-tl-title-row">
                <span class="sk-tl-kind" :class="item.kind === 'essay' ? 'is-essay' : 'is-post'">
                  {{ item.kind === 'post' ? '文章' : '随笔' }}
                </span>
                <span class="sk-tl-title">{{ item.title }}</span>
              </div>
              <p v-if="item.description" class="sk-tl-desc">{{ item.description }}</p>
            </div>

            <div class="sk-tl-right">
              <span v-for="tag in item.tags.slice(0, 2)" :key="tag" class="sk-tl-tag">
                #{{ tag }}
              </span>
              <span class="sk-tl-arrow" aria-hidden="true">↗</span>
            </div>
          </a>
        </li>
      </ul>

      <p v-else class="sk-empty-note">当前筛选条件下暂无内容。</p>
    </section>
  </div>
</template>

<style scoped>
.sk-home {
  max-width: 1080px;
  margin: 0 auto;
  padding: 2.25rem 1.25rem 3.5rem;
}

/* 顶部左对齐介绍区 */
.sk-hero {
  margin-bottom: 2rem;
}

.sk-hero-title-row {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.sk-hero-title {
  margin: 0;
  font-size: clamp(2.5rem, 5vw, 3.35rem);
  line-height: 1.05;
}

.sk-hero-chip {
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
  color: var(--sk-dim);
  background: var(--sk-soft-bg);
  border: 1px solid var(--sk-line);
  border-radius: 999px;
  padding: 0.16rem 0.65rem;
}

.sk-hero-sub {
  margin: 0.85rem 0 1.25rem;
  max-width: 640px;
  font-size: 0.98rem;
  line-height: 1.65;
  color: var(--sk-dim);
}

.sk-hero-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

/* 3 列 Sakuga 三段式卡片画廊 */
.sk-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 18px;
  margin-bottom: 3rem;
}

.sk-card {
  display: flex;
  flex-direction: column;
  border: var(--sk-border-thin);
  border-radius: var(--sk-radius-card);
  background: var(--sk-card);
  overflow: hidden;
  transition: border-color 0.2s ease, transform 0.25s var(--sk-spring);
}

.sk-card:hover {
  border-color: var(--sk-pri);
}

.sk-card-head {
  padding: 1.15rem 1.25rem 0.45rem;
}

.sk-card-label {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.sk-card-name {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--sk-ink);
}

.sk-card-tag {
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  color: var(--sk-dim);
}

.sk-card-hint {
  margin: 0.35rem 0 0;
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--sk-dim);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sk-card-stage {
  position: relative;
  flex: 1;
  min-height: 188px;
  padding: 1.5rem 1.35rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sk-stage-btn {
  max-width: 100%;
  text-align: center;
  line-height: 1.3;
  font-size: 0.98rem;
  padding: 0.78rem 1.35rem;
}

.sk-stage-empty {
  font-size: 0.9rem;
  color: var(--sk-dim);
}

.sk-toy-stage {
  flex-direction: column;
  gap: 0.7rem;
}

.sk-combo-badge {
  padding: 0.16rem 0.65rem;
  border: 2px solid var(--sk-ink);
  border-radius: 999px;
  background: var(--sk-acc);
  color: #ffffff;
  font-family: var(--sk-font-display);
  font-style: italic;
  font-weight: 900;
  font-size: 0.78rem;
  letter-spacing: 0.02em;
  box-shadow: 2px 2.5px 0 var(--sk-ink);
}

.sk-toy-btn {
  min-width: 132px;
  font-size: 1.35rem;
  padding: 0.72rem 1.75rem;
}

.sk-toy-btn.is-squashing {
  animation: sk-toy-pop 0.36s var(--sk-spring);
}

@keyframes sk-toy-pop {
  0% {
    transform: scale(1, 1);
  }
  28% {
    transform: scale(1.14, 0.82);
  }
  62% {
    transform: scale(0.94, 1.09);
  }
  100% {
    transform: scale(1, 1);
  }
}

.sk-card-acts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  padding: 0.8rem 1.1rem;
  border-top: var(--sk-border-thin);
  background: var(--sk-card);
}

.sk-meta-pill {
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: var(--sk-soft-bg);
  color: var(--sk-dim);
  font-size: 0.78rem;
  font-weight: 600;
}

.sk-act-right {
  margin-left: auto;
}

/* 下半部：紧凑时间线列表 */
.sk-timeline-section {
  border: var(--sk-border-thin);
  border-radius: var(--sk-radius-card);
  background: var(--sk-card);
  padding: 1.35rem 1.5rem 1.15rem;
}

.sk-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  padding-bottom: 0.9rem;
  border-bottom: var(--sk-border-thin);
}

.sk-section-title-group {
  display: flex;
  align-items: baseline;
  gap: 0.55rem;
}

.sk-section-title {
  margin: 0;
  font-size: 1.35rem;
}

.sk-filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.sk-tag-filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  padding: 0.8rem 0 0.25rem;
}

.sk-tag-chip {
  padding: 0.2rem 0.65rem;
  border: 1px solid var(--sk-line);
  border-radius: 999px;
  background: var(--sk-soft-bg);
  color: var(--sk-dim);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.sk-tag-chip:hover {
  border-color: var(--sk-ink);
  color: var(--sk-ink);
}

.sk-tag-chip.active {
  border-color: var(--sk-acc);
  background: var(--sk-acc);
  color: #ffffff;
}

.sk-timeline-list {
  list-style: none;
  margin: 0.5rem 0 0;
  padding: 0;
}

.sk-timeline-item {
  border-bottom: 1px solid var(--sk-line);
}

.sk-timeline-item:last-child {
  border-bottom: none;
}

.sk-timeline-link {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  padding: 0.95rem 0.45rem;
  text-decoration: none;
  border-radius: 12px;
  transition: background-color 0.18s ease;
}

.sk-timeline-link:hover {
  background: var(--sk-soft-bg);
}

.sk-tl-date {
  font-family: var(--vp-font-family-mono);
  font-size: 0.83rem;
  color: var(--sk-dim);
}

.sk-tl-main {
  min-width: 0;
}

.sk-tl-title-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.sk-tl-kind {
  padding: 0.08rem 0.5rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1.5px solid var(--sk-ink);
  color: var(--sk-ink);
  background: var(--sk-card);
}

.sk-tl-kind.is-post {
  box-shadow: 1.5px 2px 0 var(--sk-soft);
}

.sk-tl-kind.is-essay {
  box-shadow: 1.5px 2px 0 var(--sk-acc);
}

.sk-tl-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--sk-ink);
  transition: color 0.18s ease;
}

.sk-timeline-link:hover .sk-tl-title {
  color: var(--sk-pri);
}

.sk-tl-desc {
  margin: 0.28rem 0 0;
  font-size: 0.86rem;
  color: var(--sk-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sk-tl-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.sk-tl-tag {
  font-size: 0.78rem;
  color: var(--sk-dim);
}

.sk-tl-arrow {
  font-weight: 700;
  color: var(--sk-dim);
  transition: transform 0.22s var(--sk-spring), color 0.18s ease;
}

.sk-timeline-link:hover .sk-tl-arrow {
  color: var(--sk-acc);
  transform: translate(2px, -2px);
}

.sk-empty-note {
  padding: 1.5rem 0 0.5rem;
  margin: 0;
  font-size: 0.9rem;
  color: var(--sk-dim);
}

@media (max-width: 720px) {
  .sk-home {
    padding: 1.5rem 1rem 2.5rem;
  }

  .sk-timeline-section {
    padding: 1.1rem;
  }

  .sk-timeline-link {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.45rem 0.75rem;
  }

  .sk-tl-date {
    grid-column: 1 / -1;
    font-size: 0.78rem;
  }

  .sk-tl-tag {
    display: none;
  }
}
</style>
