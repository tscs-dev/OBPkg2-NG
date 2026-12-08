<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRouter } from 'vitepress'
import { Globe } from '@lucide/vue'
import { SUPPORTED_LOCALES, getMessages } from '../i18n'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const { lang, localeIndex } = useData()
const router = useRouter()

const t = computed(() => getMessages(lang.value))

const localeMap: Record<string, string> = {
  root: 'en',
  en: 'en',
  'zh-CN': 'zh-CN',
  zh: 'zh',
  ja: 'ja',
  ko: 'ko',
}

const currentLocaleCode = computed(() => localeMap[localeIndex.value] ?? 'zh-CN')

function shuffleArray<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
const shuffledLocales = shuffleArray([...SUPPORTED_LOCALES])

function handleLocaleChange(targetCode: unknown) {
  if (typeof targetCode !== 'string' || !targetCode) return
  router.go(`/${targetCode}/index.android.html`)
}
</script>

<template>
  <header class="sticky top-0 z-50 h-11 bg-toolbar-bg text-white shrink-0 border-b border-black/10">
    <div class="max-w-2xl mx-auto px-3.5 sm:px-5 h-full flex items-center justify-between gap-3">
      <div class="flex items-baseline gap-2 min-w-0 select-none">
        <span class="text-sm font-bold tracking-tight truncate">{{ t.brand.title }}</span>
        <span v-if="t.brand.subtitle" class="text-xs text-white/75 font-normal truncate">
          {{ t.brand.subtitle }}
        </span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <button
            type="button"
            class="h-7 px-2 flex items-center gap-1.5 text-xs font-medium bg-black/10 text-white/90 hover:bg-black/20 hover:text-white border border-white/20 transition-colors cursor-pointer shrink-0"
            :aria-label="t.nav.language"
          >
            <Globe class="size-3.5 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-40 rounded-none">
          <DropdownMenuRadioGroup
            :model-value="currentLocaleCode"
            @update:model-value="handleLocaleChange"
          >
            <DropdownMenuRadioItem
              v-for="loc in shuffledLocales"
              :key="loc.code"
              :value="loc.code"
              class="rounded-none cursor-pointer"
            >
              {{ loc.label }}
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </header>
</template>
