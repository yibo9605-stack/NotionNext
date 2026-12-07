import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import ContentList from './components/ContentList.vue'
import SakugaHome from './components/SakugaHome.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('ContentList', ContentList)
    app.component('SakugaHome', SakugaHome)
  }
} satisfies Theme
