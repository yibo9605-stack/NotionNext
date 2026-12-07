<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import { triggerSakugaFromElement } from '../utils/sakugaFx'

const route = useRoute()
const clapBtnRef = ref<HTMLButtonElement | null>(null)
const claps = ref(0)

const backTarget = computed(() => {
  if (route.path.startsWith('/posts/') && route.path !== '/posts/') {
    return { href: '/posts/', label: '返回文章列表' }
  }
  if (route.path.startsWith('/essays/') && route.path !== '/essays/') {
    return { href: '/essays/', label: '返回随笔列表' }
  }
  return null
})

function storageKey(path: string) {
  return `blog12:claps:${path}`
}

function loadClaps() {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(storageKey(route.path))
    claps.value = raw ? Math.max(0, Number(raw) || 0) : 0
  } catch {
    claps.value = 0
  }
}

function handleClap() {
  claps.value += 1
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey(route.path), String(claps.value))
    } catch {
      // 忽略存储限制
    }
  }
  const words = ['NICE!', '绝赞!', '赞!', 'GOOD!', 'YES!']
  const word = claps.value % 5 === 0 ? `×${claps.value} BOOM!` : words[claps.value % words.length]
  triggerSakugaFromElement(clapBtnRef.value, 'clap', word)
}

watch(() => route.path, loadClaps)
onMounted(loadClaps)
</script>

<template>
  <div v-if="backTarget" class="sk-clap-card">
    <div class="sk-clap-copy">
      <p class="sk-clap-title sk-display">读完这篇了？</p>
      <p class="sk-clap-desc">拍一下按钮放个作画烟花，数据保存在你的本地浏览器里。</p>
    </div>

    <div class="sk-clap-actions">
      <button
        ref="clapBtnRef"
        type="button"
        class="sk-btn sk-btn--accent"
        @click="handleClap"
      >
        <span>赞一个!</span>
        <span v-if="claps > 0" class="sk-clap-count">+{{ claps }}</span>
      </button>

      <a :href="backTarget.href" class="sk-pill">
        <span>{{ backTarget.label }}</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.sk-clap-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  margin-top: 2.5rem;
  margin-bottom: 1.5rem;
  padding: 1.35rem 1.5rem;
  border: var(--sk-border-thin);
  border-radius: var(--sk-radius-card);
  background: var(--sk-card);
}

.sk-clap-copy {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.sk-clap-title {
  margin: 0;
  font-size: 1.1rem;
}

.sk-clap-desc {
  margin: 0;
  font-size: 0.86rem;
  color: var(--sk-dim);
}

.sk-clap-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.sk-clap-count {
  padding: 0.08rem 0.5rem;
  border-radius: 999px;
  background: var(--sk-acc);
  color: #ffffff;
  font-size: 0.82rem;
  font-style: normal;
  font-weight: 800;
}
</style>
