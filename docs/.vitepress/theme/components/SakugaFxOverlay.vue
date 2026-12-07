<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import {
  initVfxPreference,
  onSakugaFx,
  type SakugaPreset,
  type SakugaTriggerPayload
} from '../utils/sakugaFx'

interface RingParticle {
  kind: 'ring'
  x: number
  y: number
  r: number
  maxR: number
  color: string
  lineWidth: number
  age: number
  life: number
}

interface SpikeParticle {
  kind: 'spike'
  x: number
  y: number
  angle: number
  dist: number
  speed: number
  length: number
  width: number
  color: string
  age: number
  life: number
}

interface SmokeParticle {
  kind: 'smoke'
  x: number
  y: number
  vx: number
  vy: number
  r: number
  fill: string
  stroke: string
  age: number
  life: number
}

interface ShardParticle {
  kind: 'shard'
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vRot: number
  color: string
  stroke: string
  age: number
  life: number
}

interface StarParticle {
  kind: 'star'
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  color: string
  age: number
  life: number
}

interface WordParticle {
  kind: 'word'
  x: number
  y: number
  vy: number
  text: string
  rot: number
  fill: string
  stroke: string
  shadow: string
  fontSize: number
  age: number
  life: number
}

type FxParticle =
  | RingParticle
  | SpikeParticle
  | SmokeParticle
  | ShardParticle
  | StarParticle
  | WordParticle

const canvasRef = ref<HTMLCanvasElement | null>(null)
const particles: FxParticle[] = []
let rafId = 0
let lastTime = 0
let unsubscribe: (() => void) | null = null

const PRESET_WORDS: Record<SakugaPreset, string[]> = {
  burst: ['砰!', 'BOOM!', 'ZAP!', '啪!', 'POW!'],
  sparkle: ['叮!', 'POP!', '闪!', 'CLICK!'],
  toggle: ['SWAP!', '叮!', '切!'],
  clap: ['NICE!', '绝赞!', '赞!', 'YES!'],
  finish: ['DONE!', '读完!', 'CLEAR!']
}

function readPalette() {
  const styles = getComputedStyle(document.documentElement)
  const pick = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback
  const dark = document.documentElement.classList.contains('dark')
  return {
    dark,
    ink: pick('--sk-ink', dark ? '#f0eeff' : '#1d1a4a'),
    pri: pick('--sk-pri', dark ? '#a29eff' : '#8f8df7'),
    soft: pick('--sk-soft', dark ? '#5952c7' : '#b8b3ff'),
    acc: pick('--sk-acc', dark ? '#ff6bb0' : '#ff5fa8'),
    page: pick('--sk-page', dark ? '#131129' : '#ffffff')
  }
}

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function spawn(payload: SakugaTriggerPayload) {
  const { x, y, preset = 'burst' } = payload
  const palette = readPalette()
  const word = payload.word || randomPick(PRESET_WORDS[preset])
  const accentColors = [palette.acc, palette.pri, palette.soft]

  if (preset === 'burst') {
    particles.push({
      kind: 'ring',
      x,
      y,
      r: 8,
      maxR: 82,
      color: palette.acc,
      lineWidth: 5,
      age: 0,
      life: 0.34
    })
    particles.push({
      kind: 'ring',
      x,
      y,
      r: 4,
      maxR: 56,
      color: palette.ink,
      lineWidth: 3,
      age: 0,
      life: 0.26
    })

    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25
      particles.push({
        kind: 'spike',
        x,
        y,
        angle,
        dist: 12,
        speed: 190 + Math.random() * 140,
        length: 18 + Math.random() * 20,
        width: 5 + Math.random() * 3,
        color: i % 2 === 0 ? palette.acc : palette.pri,
        age: 0,
        life: 0.28 + Math.random() * 0.12
      })
    }

    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 75 + Math.random() * 140
      particles.push({
        kind: 'smoke',
        x: x + Math.cos(angle) * 8,
        y: y + Math.sin(angle) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        r: 9 + Math.random() * 10,
        fill: i % 3 === 0 ? palette.soft : palette.page,
        stroke: palette.ink,
        age: 0,
        life: 0.48 + Math.random() * 0.22
      })
    }

    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 130 + Math.random() * 190
      particles.push({
        kind: 'shard',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 14,
        color: randomPick(accentColors),
        stroke: palette.ink,
        age: 0,
        life: 0.42 + Math.random() * 0.2
      })
    }

    particles.push({
      kind: 'word',
      x: x + (Math.random() - 0.5) * 26,
      y: y - 28,
      vy: -52,
      text: word,
      rot: (Math.random() - 0.5) * 0.24,
      fill: palette.acc,
      stroke: palette.dark ? '#131129' : palette.ink,
      shadow: palette.pri,
      fontSize: 28,
      age: 0,
      life: 0.72
    })
  } else if (preset === 'sparkle') {
    particles.push({
      kind: 'ring',
      x,
      y,
      r: 5,
      maxR: 46,
      color: palette.pri,
      lineWidth: 3,
      age: 0,
      life: 0.28
    })

    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4
      const speed = 75 + Math.random() * 85
      particles.push({
        kind: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 15,
        size: 7 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        color: i % 2 === 0 ? palette.acc : palette.pri,
        age: 0,
        life: 0.42 + Math.random() * 0.16
      })
    }

    particles.push({
      kind: 'word',
      x,
      y: y - 22,
      vy: -38,
      text: word,
      rot: (Math.random() - 0.5) * 0.16,
      fill: palette.pri,
      stroke: palette.dark ? '#131129' : palette.ink,
      shadow: palette.acc,
      fontSize: 20,
      age: 0,
      life: 0.58
    })
  } else if (preset === 'toggle') {
    particles.push({
      kind: 'ring',
      x,
      y,
      r: 6,
      maxR: 70,
      color: palette.pri,
      lineWidth: 4,
      age: 0,
      life: 0.36
    })

    for (let i = 0; i < 7; i++) {
      const angle = (Math.PI * 2 * i) / 7
      const speed = 70 + Math.random() * 80
      particles.push({
        kind: 'smoke',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 8 + Math.random() * 7,
        fill: i % 2 === 0 ? palette.soft : palette.page,
        stroke: palette.ink,
        age: 0,
        life: 0.45 + Math.random() * 0.16
      })
    }

    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 100 + Math.random() * 90
      particles.push({
        kind: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 8 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        color: palette.acc,
        age: 0,
        life: 0.48
      })
    }

    particles.push({
      kind: 'word',
      x,
      y: y + 32,
      vy: 20,
      text: word,
      rot: -0.08,
      fill: palette.acc,
      stroke: palette.dark ? '#131129' : palette.ink,
      shadow: palette.pri,
      fontSize: 20,
      age: 0,
      life: 0.62
    })
  } else {
    // clap & finish
    const count = preset === 'finish' ? 14 : 10
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8
      const speed = 130 + Math.random() * 170
      particles.push({
        kind: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 8 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        color: randomPick(accentColors),
        age: 0,
        life: 0.55 + Math.random() * 0.25
      })
    }

    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 60 + Math.random() * 90
      particles.push({
        kind: 'smoke',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        r: 8 + Math.random() * 8,
        fill: palette.page,
        stroke: palette.ink,
        age: 0,
        life: 0.5 + Math.random() * 0.2
      })
    }

    particles.push({
      kind: 'word',
      x,
      y: y - 26,
      vy: -48,
      text: word,
      rot: (Math.random() - 0.5) * 0.2,
      fill: palette.acc,
      stroke: palette.dark ? '#131129' : palette.ink,
      shadow: palette.pri,
      fontSize: preset === 'finish' ? 24 : 26,
      age: 0,
      life: 0.78
    })
  }

  ensureLoop()
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? size : size * 0.32
    const a = (Math.PI * i) / 4
    const px = Math.cos(a) * r
    const py = Math.sin(a) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(window.innerWidth * dpr)
  canvas.height = Math.floor(window.innerHeight * dpr)
  canvas.style.width = `${window.innerWidth}px`
  canvas.style.height = `${window.innerHeight}px`
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

function step(now: number) {
  const canvas = canvasRef.value
  if (!canvas) {
    rafId = 0
    return
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    rafId = 0
    return
  }

  const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016
  lastTime = now

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.age += dt
    if (p.age >= p.life) {
      particles.splice(i, 1)
      continue
    }

    const t = p.age / p.life
    const easeOut = 1 - Math.pow(1 - t, 3)

    if (p.kind === 'ring') {
      const r = p.r + (p.maxR - p.r) * easeOut
      ctx.save()
      ctx.globalAlpha = 1 - t
      ctx.strokeStyle = p.color
      ctx.lineWidth = Math.max(1, p.lineWidth * (1 - t))
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    } else if (p.kind === 'spike') {
      p.dist += p.speed * dt * (1 - t * 0.65)
      const len = p.length * (1 - t * 0.55)
      const w = p.width * (1 - t)
      ctx.save()
      ctx.globalAlpha = 1 - t
      ctx.translate(
        p.x + Math.cos(p.angle) * p.dist,
        p.y + Math.sin(p.angle) * p.dist
      )
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(len, 0)
      ctx.lineTo(0, w)
      ctx.lineTo(-len * 0.35, 0)
      ctx.lineTo(0, -w)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    } else if (p.kind === 'smoke') {
      p.vx *= 0.92
      p.vy *= 0.92
      p.x += p.vx * dt
      p.y += p.vy * dt
      const scale = t < 0.25 ? 0.5 + (t / 0.25) * 0.65 : 1.15 - ((t - 0.25) / 0.75) * 0.85
      const r = Math.max(1.5, p.r * scale)
      ctx.save()
      ctx.globalAlpha = Math.max(0, 1 - Math.pow(t, 1.8))
      ctx.fillStyle = p.fill
      ctx.strokeStyle = p.stroke
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    } else if (p.kind === 'shard') {
      p.vy += 320 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += p.vRot * dt
      const s = p.size * (1 - t * 0.5)
      ctx.save()
      ctx.globalAlpha = 1 - t
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      ctx.strokeStyle = p.stroke
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.rect(-s / 2, -s / 2, s, s * 0.75)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    } else if (p.kind === 'star') {
      p.vx *= 0.94
      p.vy = p.vy * 0.94 + 140 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += 3.5 * dt
      const s = p.size * (t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8)
      ctx.save()
      ctx.globalAlpha = 1 - Math.pow(t, 2)
      drawStar(ctx, p.x, p.y, Math.max(1, s), p.rot, p.color)
      ctx.restore()
    } else if (p.kind === 'word') {
      p.y += p.vy * dt * (1 - t * 0.5)
      // 弹性过冲缩放（漫画拟声字入场感）
      const pop =
        t < 0.18
          ? 0.4 + (t / 0.18) * 0.85
          : t < 0.34
            ? 1.25 - ((t - 0.18) / 0.16) * 0.25
            : 1
      ctx.save()
      ctx.globalAlpha = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.scale(pop, pop)
      ctx.font = `italic 900 ${p.fontSize}px "Avenir Next", "Nunito", "PingFang SC", system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.lineJoin = 'round'
      // 硬边偏移阴影
      ctx.fillStyle = p.shadow
      ctx.fillText(p.text, 3, 3.5)
      // 粗墨线描边
      ctx.strokeStyle = p.stroke
      ctx.lineWidth = 5.5
      ctx.strokeText(p.text, 0, 0)
      // 亮色填充
      ctx.fillStyle = p.fill
      ctx.fillText(p.text, 0, 0)
      ctx.restore()
    }
  }

  if (particles.length > 0) {
    rafId = window.requestAnimationFrame(step)
  } else {
    rafId = 0
    lastTime = 0
  }
}

function ensureLoop() {
  if (!rafId && typeof window !== 'undefined') {
    lastTime = 0
    rafId = window.requestAnimationFrame(step)
  }
}

onMounted(() => {
  initVfxPreference()
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
  unsubscribe = onSakugaFx(spawn)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
  if (unsubscribe) unsubscribe()
  if (rafId) window.cancelAnimationFrame(rafId)
})
</script>

<template>
  <canvas ref="canvasRef" class="sakuga-fx-canvas" aria-hidden="true" />
</template>

<style scoped>
.sakuga-fx-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 9999;
}
</style>
