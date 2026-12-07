import { ref } from 'vue'

export type SakugaPreset = 'burst' | 'sparkle' | 'toggle' | 'clap' | 'finish'

export interface SakugaTriggerPayload {
  x: number
  y: number
  preset?: SakugaPreset
  word?: string
}

const STORAGE_KEY = 'blog12:vfx-enabled'

export const vfxEnabled = ref(true)

type FxListener = (payload: SakugaTriggerPayload) => void
const listeners = new Set<FxListener>()

let initialized = false

export function initVfxPreference() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved !== null) {
      vfxEnabled.value = saved === 'true'
      return
    }
  } catch {
    // 忽略受限存储环境
  }
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  vfxEnabled.value = !prefersReduced
}

export function setVfxEnabled(next: boolean) {
  vfxEnabled.value = next
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      // 忽略受限存储环境
    }
  }
}

export function toggleVfxEnabled(anchorEl?: HTMLElement | null) {
  const next = !vfxEnabled.value
  setVfxEnabled(next)
  if (next && anchorEl) {
    const rect = anchorEl.getBoundingClientRect()
    triggerSakugaFx({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      preset: 'sparkle',
      word: 'VFX ON!'
    })
  }
}

export function onSakugaFx(listener: FxListener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function triggerSakugaFx(payload: SakugaTriggerPayload) {
  if (typeof window === 'undefined') return
  initVfxPreference()
  if (!vfxEnabled.value) return
  for (const listener of listeners) {
    listener(payload)
  }
}

export function triggerSakugaFromElement(
  el: HTMLElement | null | undefined,
  preset: SakugaPreset = 'burst',
  word?: string
) {
  if (typeof window === 'undefined' || !el) return
  const rect = el.getBoundingClientRect()
  triggerSakugaFx({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    preset,
    word
  })
}
