<script setup lang="ts">
import { ref } from 'vue'
import { useData } from 'vitepress'
import {
  toggleVfxEnabled,
  triggerSakugaFromElement,
  vfxEnabled
} from '../utils/sakugaFx'

const { isDark } = useData()
const toggleBtnRef = ref<HTMLButtonElement | null>(null)
const vfxBtnRef = ref<HTMLButtonElement | null>(null)
const bouncing = ref(false)

function handleDarkToggle() {
  isDark.value = !isDark.value
  bouncing.value = false
  requestAnimationFrame(() => {
    bouncing.value = true
  })
  const word = isDark.value ? 'NIGHT!' : 'DAY!'
  // 等下一帧 html.dark class 更新后再读取最新色板
  requestAnimationFrame(() => {
    triggerSakugaFromElement(toggleBtnRef.value, 'toggle', word)
  })
}

function handleVfxToggle() {
  toggleVfxEnabled(vfxBtnRef.value)
}
</script>

<template>
  <div class="sk-nav-controls">
    <button
      ref="vfxBtnRef"
      type="button"
      class="sk-vfx-pill"
      :class="{ active: vfxEnabled }"
      :title="vfxEnabled ? '点击关闭作画特效 (VFX)' : '点击开启作画特效 (VFX)'"
      @click="handleVfxToggle"
    >
      <span class="sk-vfx-dot" />
      <span>VFX</span>
    </button>

    <button
      ref="toggleBtnRef"
      type="button"
      role="switch"
      :aria-checked="isDark"
      :aria-label="isDark ? '切换到浅色模式' : '切换到暗黑模式'"
      :title="isDark ? '切换到浅色模式' : '切换到暗黑模式'"
      class="sk-dark-toggle"
      :class="{ 'is-dark': isDark, 'is-bouncing': bouncing }"
      @animationend="bouncing = false"
      @click="handleDarkToggle"
    >
      <span class="sk-dark-track-icon sk-icon-sun" aria-hidden="true">☀</span>
      <span class="sk-dark-track-icon sk-icon-moon" aria-hidden="true">☾</span>
      <span class="sk-dark-thumb" />
    </button>
  </div>
</template>

<style scoped>
.sk-nav-controls {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-left: 0.75rem;
}

.sk-vfx-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  height: 30px;
  padding: 0 0.7rem;
  border: 1.5px solid var(--sk-line);
  border-radius: 999px;
  background: var(--sk-card);
  color: var(--sk-dim);
  font-family: var(--sk-font-display);
  font-style: italic;
  font-weight: 800;
  font-size: 0.74rem;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.22s var(--sk-spring);
}

.sk-vfx-pill:hover {
  border-color: var(--sk-ink);
  color: var(--sk-ink);
  transform: translateY(-1px);
}

.sk-vfx-pill.active {
  border-color: var(--sk-ink);
  color: var(--sk-ink);
  background: var(--sk-soft-bg);
}

.sk-vfx-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--sk-dim);
  transition: background-color 0.2s ease, transform 0.22s var(--sk-spring);
}

.sk-vfx-pill.active .sk-vfx-dot {
  background: var(--sk-acc);
  transform: scale(1.15);
}

/* Sakuga 风格粗墨线弹簧开关 */
.sk-dark-toggle {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  width: 56px;
  height: 30px;
  padding: 0 7px;
  border: 2.5px solid var(--sk-ink);
  border-radius: 999px;
  background: var(--sk-soft-bg);
  box-shadow: 2.5px 3px 0 var(--sk-soft);
  cursor: pointer;
  transition:
    background-color 0.25s ease,
    box-shadow 0.25s var(--sk-spring),
    transform 0.22s var(--sk-spring);
}

.sk-dark-toggle:hover {
  transform: translate(-1px, -1px);
  box-shadow: 3.5px 4px 0 var(--sk-soft);
}

.sk-dark-toggle:active {
  transform: scale(0.94, 0.9);
}

.sk-dark-toggle.is-dark {
  background: #2b2559;
  box-shadow: 2.5px 3px 0 var(--sk-acc);
}

.sk-dark-toggle.is-bouncing {
  animation: sk-squash 0.34s var(--sk-spring);
}

.sk-dark-track-icon {
  font-size: 0.72rem;
  line-height: 1;
  user-select: none;
  z-index: 1;
}

.sk-icon-sun {
  color: var(--sk-ink);
  opacity: 0.85;
}

.sk-icon-moon {
  color: #f0eeff;
  opacity: 0.85;
}

.sk-dark-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 21px;
  height: 21px;
  border: 2.2px solid var(--sk-ink);
  border-radius: 50%;
  background: var(--sk-card);
  box-shadow: inset -2px -2px 0 var(--sk-soft);
  transition:
    transform 0.32s var(--sk-spring),
    background-color 0.25s ease;
  z-index: 2;
}

.sk-dark-toggle.is-dark .sk-dark-thumb {
  transform: translateX(26px);
  background: var(--sk-pri);
  box-shadow: inset -2px -2px 0 var(--sk-acc);
}

@keyframes sk-squash {
  0% {
    transform: scale(1, 1);
  }
  30% {
    transform: scale(1.12, 0.84);
  }
  65% {
    transform: scale(0.95, 1.07);
  }
  100% {
    transform: scale(1, 1);
  }
}
</style>

<style>
html.dark .sk-dark-toggle {
  background: #2b2559;
  box-shadow: 2.5px 3px 0 var(--sk-acc);
}

html.dark .sk-dark-toggle .sk-dark-thumb {
  transform: translateX(26px);
  background: var(--sk-pri);
  box-shadow: inset -2px -2px 0 var(--sk-acc);
}
</style>
