import { createContentLoader } from 'vitepress'

export interface ContentItem {
  title: string
  url: string
  date: string
  description: string
  tags: string[]
}

declare const data: ContentItem[]
export { data }

function formatDate(raw: unknown): { text: string; timestamp: number } {
  if (!raw) return { text: '', timestamp: 0 }
  const date = raw instanceof Date ? raw : new Date(String(raw))
  if (Number.isNaN(date.getTime())) return { text: String(raw), timestamp: 0 }
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return { text: `${y}-${m}-${d}`, timestamp: date.getTime() }
}

export default createContentLoader('posts/*.md', {
  transform(raw) {
    return raw
      .filter((page) => page.url !== '/posts/' && !page.frontmatter.draft)
      .map((page) => {
        const parsed = formatDate(page.frontmatter.date)
        return {
          title: page.frontmatter.title || '未命名文章',
          url: page.url,
          date: parsed.text,
          timestamp: parsed.timestamp,
          description: page.frontmatter.description || '',
          tags: Array.isArray(page.frontmatter.tags) ? page.frontmatter.tags : []
        }
      })
      .sort((a, b) => b.timestamp - a.timestamp)
      .map(({ timestamp: _, ...item }) => item)
  }
})
