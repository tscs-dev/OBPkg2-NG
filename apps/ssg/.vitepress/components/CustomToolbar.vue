<script setup lang="ts">
import { ref, computed } from 'vue'
import { useData, useRoute, useRouter, inBrowser } from 'vitepress'
import { Home, Package, Info, Globe, Menu } from '@lucide/vue'
import { SUPPORTED_LOCALES, getMessages } from '../i18n'
import { buildRegUrl } from '../lib/env'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'

const { lang, localeIndex } = useData()
const route = useRoute()
const router = useRouter()

const t = computed(() => getMessages(lang.value))

const mobileMenuOpen = ref(false)

function shuffleArray<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
const shuffledLocales = shuffleArray([...SUPPORTED_LOCALES])

const localeMap: Record<string, string> = {
  root: 'en',
  en: 'en',
  'zh-CN': 'zh-CN',
  zh: 'zh',
  ja: 'ja',
  ko: 'ko',
}

const currentLocaleCode = computed(() => localeMap[localeIndex.value] ?? 'en')

function localePath(path: string) {
  const prefix = currentLocaleCode.value
  return `/${prefix}${path}`
}

const isHomeActive = computed(() => {
  const normalized = route.path.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/'
  return normalized === `/${currentLocaleCode.value}` || normalized === '/'
})

const packagesUrl = computed(() => buildRegUrl('/packages'))
const aboutUrl = computed(() => buildRegUrl('/about'))

function handleLocaleChange(targetCode: string) {
  const currentPrefix = `/${currentLocaleCode.value}`
  let subPath = route.path.startsWith(currentPrefix)
    ? route.path.slice(currentPrefix.length)
    : '/'
  if (!subPath.startsWith('/')) subPath = `/${subPath}`
  const search = inBrowser ? window.location.search : ''
  router.go(`/${targetCode}${subPath}${search}`)
}
</script>

<template>
  <header class="sticky top-0 z-50 h-12 bg-toolbar-bg text-white shrink-0 border-b border-black/10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
      <div class="flex items-center gap-2.5 sm:gap-5 min-w-0">
        <a
          :href="localePath('/')"
          class="flex items-baseline gap-2 shrink-0 hover:opacity-90 transition-opacity"
        >
          <span class="text-sm sm:text-[15px] font-bold tracking-tight">{{ t.brand.title }}</span>
          <span class="hidden sm:inline text-xs text-white/75 font-normal">
            {{ t.brand.subtitle }}
          </span>
        </a>

        <!-- Hamburger (< sm) -->
        <button
          type="button"
          class="sm:hidden h-8 px-2 flex items-center justify-center text-white/90 hover:text-white hover:bg-black/10 transition-colors cursor-pointer"
          :aria-label="t.nav.menu"
          @click="mobileMenuOpen = true"
        >
          <Menu class="size-4" />
        </button>

        <nav class="hidden sm:flex items-center h-12" aria-label="Main navigation">
          <a
            :href="localePath('/')"
            class="relative h-full px-2 sm:px-3 flex items-center gap-1.5 text-[13px] font-medium transition-colors"
            :class="
              isHomeActive
                ? 'bg-black/15 text-white'
                : 'text-white/80 hover:text-white hover:bg-black/10'
            "
          >
            <Home class="size-3.5 shrink-0" />
            <span>{{ t.nav.home }}</span>
            <span
              v-if="isHomeActive"
              class="absolute inset-x-0 bottom-0 h-0.5 bg-white"
            />
          </a>

          <a
            :href="packagesUrl"
            class="relative h-full px-2 sm:px-3 flex items-center gap-1.5 text-[13px] font-medium transition-colors text-white/80 hover:text-white hover:bg-black/10"
          >
            <Package class="size-3.5 shrink-0" />
            <span>{{ t.nav.packages }}</span>
          </a>

          <a
            :href="aboutUrl"
            class="relative h-full px-2 sm:px-3 flex items-center gap-1.5 text-[13px] font-medium transition-colors text-white/80 hover:text-white hover:bg-black/10"
          >
            <Info class="size-3.5 shrink-0" />
            <span>{{ t.nav.about }}</span>
          </a>
        </nav>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <!-- Language switcher -->
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <button
              type="button"
              class="h-8 px-2.5 flex items-center gap-1.5 text-sm font-medium bg-black/10 text-white/90 hover:bg-black/20 hover:text-white border border-white/20 transition-colors cursor-pointer"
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
    </div>
  </header>

  <!-- Mobile nav drawer -->
  <Sheet v-model:open="mobileMenuOpen">
    <SheetContent side="left" class="w-64 p-0">
      <SheetHeader class="px-5 pt-5 pb-3">
        <SheetTitle class="text-sm font-bold tracking-tight">
          {{ t.brand.title }}
        </SheetTitle>
      </SheetHeader>
      <Separator />
      <nav class="flex flex-col py-2" aria-label="Mobile navigation">
        <a
          :href="localePath('/')"
          class="px-5 py-2.5 flex items-center gap-3 text-sm font-medium transition-colors"
          :class="
            isHomeActive
              ? 'bg-primary/10 text-primary'
              : 'text-foreground/85 hover:bg-muted/80 hover:text-foreground'
          "
          @click="mobileMenuOpen = false"
        >
          <Home class="size-4 shrink-0" />
          <span>{{ t.nav.home }}</span>
        </a>
        <a
          :href="packagesUrl"
          class="px-5 py-2.5 flex items-center gap-3 text-sm font-medium transition-colors text-foreground/85 hover:bg-muted/80 hover:text-foreground"
          @click="mobileMenuOpen = false"
        >
          <Package class="size-4 shrink-0" />
          <span>{{ t.nav.packages }}</span>
        </a>
        <a
          :href="aboutUrl"
          class="px-5 py-2.5 flex items-center gap-3 text-sm font-medium transition-colors text-foreground/85 hover:bg-muted/80 hover:text-foreground"
          @click="mobileMenuOpen = false"
        >
          <Info class="size-4 shrink-0" />
          <span>{{ t.nav.about }}</span>
        </a>
      </nav>
    </SheetContent>
  </Sheet>
</template>
