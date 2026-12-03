import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ContentList from './components/ContentList.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ContentList', ContentList)
  }
} satisfies Theme
