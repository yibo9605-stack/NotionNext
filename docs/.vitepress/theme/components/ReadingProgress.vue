<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import { triggerSakugaFx } from '../utils/sakugaFx'

const props = defineProps<{
  active: boolean
}>()

const route = useRoute()
const progress = ref(0)
let celebratedForPath = ''

function updateProgress() {
  if (!props.active || typeof window === 'undefined') {
    progress.value = 0
    return
  }
  const doc = document.documentElement
  const scrollHeight = doc.scrollHeight - window.innerHeight
  if (scrollHeight <= 40) {
    progress.value = 0
    return
  }
  const pct = Math.min(100, Math.max(0, (window.scrollY / scrollHeight) * 100))
  progress.value = pct

  if (pct >= 98.5 && celebratedForPath !== route.path) {
    celebratedForPath = route.path
    triggerSakugaFx({
      x: window.innerWidth * 0.5,
      y: 88,
      preset: 'finish',
      word: '读完!'
    })
  }
}

watch(
  () => route.path,
  () => {
    progress.value = 0
    celebratedForPath = ''
    requestAnimationFrame(updateProgress)
  }
)

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('resize', updateProgress, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('resize', updateProgress)
})
</script>

<template>
  <div v-if="active" class="sk-progress-wrap" aria-hidden="true">
    <div class="sk-progress-fill" :style="{ width: `${progress}%` }" />
  </div>
</template>

<style scoped>
.sk-progress-wrap {
  position: fixed;
  top: var(--vp-nav-height);
  left: 0;
  right: 0;
  height: 4px;
  background: transparent;
  z-index: 40;
  pointer-events: none;
}

.sk-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--sk-pri) 0%, var(--sk-acc) 100%);
  border-radius: 0 999px 999px 0;
  transition: width 0.08s linear;
}
</style>
