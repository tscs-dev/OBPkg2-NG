import type { Theme } from 'vitepress'
import { useData, inBrowser } from 'vitepress'
import { watchEffect } from 'vue'
import DefaultTheme from 'vitepress/theme-without-fonts'
import SiteLayout from './SiteLayout.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: SiteLayout,
  setup() {
    const { lang } = useData()
    watchEffect(() => {
      if (inBrowser) {
        document.cookie = `vp_lang=${lang.value}; max-age=31536000; path=/`
      }
    })
  },
} satisfies Theme
