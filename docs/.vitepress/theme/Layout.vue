<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useRoute } from 'vitepress'
import SakugaFxOverlay from './components/SakugaFxOverlay.vue'
import SakugaNavControls from './components/SakugaNavControls.vue'
import ReadingProgress from './components/ReadingProgress.vue'
import ArticleMetaHeader from './components/ArticleMetaHeader.vue'
import ArticleClapFooter from './components/ArticleClapFooter.vue'
import { triggerSakugaFromElement } from './utils/sakugaFx'

const { Layout } = DefaultTheme
const route = useRoute()

const isHome = computed(() => route.path === '/' || route.path === '/index.html')

const isPostDetail = computed(
  () =>
    route.path.startsWith('/posts/') &&
    route.path !== '/posts/' &&
    route.path !== '/posts/index.html'
)

const isEssayDetail = computed(
  () =>
    route.path.startsWith('/essays/') &&
    route.path !== '/essays/' &&
    route.path !== '/essays/index.html'
)

const showReadingProgress = computed(() => isPostDetail.value || isEssayDetail.value)

function handleGlobalClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return
  const copyBtn = target.closest('.vp-doc div[class*="language-"] > button.copy') as HTMLElement | null
  if (copyBtn) {
    triggerSakugaFromElement(copyBtn, 'sparkle', 'COPIED!')
  }
}

onMounted(() => {
  document.addEventListener('click', handleGlobalClick)
})

onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick)
})
</script>

<template>
  <div
    class="sk-app-shell"
    :class="{
      'is-essay-page': isEssayDetail,
      'is-custom-home': isHome
    }"
  >
    <ReadingProgress :active="showReadingProgress" />
    <SakugaFxOverlay />

    <Layout>
      <template #nav-bar-content-after>
        <SakugaNavControls />
      </template>

      <template #nav-screen-content-after>
        <div class="sk-mobile-controls">
          <SakugaNavControls />
        </div>
      </template>

      <template #doc-before>
        <ArticleMetaHeader />
      </template>

      <template #doc-footer-before>
        <ArticleClapFooter />
      </template>
    </Layout>
  </div>
</template>

<style scoped>
.sk-mobile-controls {
  display: flex;
  justify-content: center;
  padding-top: 1.25rem;
}
</style>
