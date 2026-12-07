<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { getMessages } from '../i18n'
import { buildRegUrl } from '../lib/env'

const { lang, localeIndex } = useData()
const t = computed(() => getMessages(lang.value))

const gplPath = computed(() => {
  const prefix = localeIndex.value === 'root' ? 'zh-CN' : localeIndex.value
  return `/${prefix}/gplv3`
})

const aboutUrl = computed(() => buildRegUrl('/about'))
</script>

<template>
  <footer class="border-t border-border bg-muted/25">
    <div
      class="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-muted-foreground"
    >
      <p>{{ t.footer.credit }}</p>

      <nav
        class="flex flex-wrap items-center gap-x-5 gap-y-1.5"
        aria-label="Footer navigation"
      >
        <a
          :href="aboutUrl"
          class="hover:text-foreground transition-colors"
        >
          {{ t.footer.about }}
        </a>
        <a
          :href="gplPath"
          class="hover:text-foreground transition-colors"
        >
          {{ t.footer.gplv3 }}
        </a>
        <a
          href="https://github.com/tscs-dev/BCSClientAndroid"
          target="_blank"
          rel="noopener"
          class="hover:text-foreground transition-colors"
        >
          {{ t.footer.github }}
        </a>
      </nav>
    </div>
  </footer>
</template>
