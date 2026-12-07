<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { inBrowser, useData } from 'vitepress'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clipboard,
  Download,
  ExternalLink,
  Home,
  ImageOff,
  RefreshCw,
} from '@lucide/vue'
import { getMessages } from '../i18n'
import { ENV, buildRegPackageUrl, buildRegUrl } from '../lib/env'
import {
  ApiNotFoundError,
  fetchPackageById,
  formatString3,
  getPackageCreatorName,
  type PackageDetail,
} from '../lib/api'
import { parseInstallToken, type TokenResult } from '../lib/installToken'
import { Button } from './ui/button'
import { Skeleton } from './ui/skeleton'
import SiteFooter from './SiteFooter.vue'

const { lang, localeIndex } = useData()
const t = computed(() => getMessages(lang.value))

const localePath = computed(() => {
  const prefix = localeIndex.value === 'root' ? 'zh-CN' : localeIndex.value
  return `/${prefix}/`
})
const catalogUrl = computed(() => buildRegUrl('/packages'))

// --- Token 解析 ---
const tokenResult = ref<TokenResult | null>(null)
const pkg = ref<PackageDetail | null>(null)
const loading = ref(true)
const errorKind = ref<'not_found' | 'network' | null>(null)

// --- 微信/QQ 内置浏览器检测 ---
const isInAppBrowser = ref(false)

// --- Deep link ---
const deepLinkUrl = computed(() => {
  if (!pkg.value) return null
  return `bvecontentservice://androidcall/install.html?id=${encodeURIComponent(pkg.value.Identifier)}`
})
const searchName = computed(() => {
  if (!pkg.value) return ''
  return formatString3(pkg.value.Name, 'en') || formatString3(pkg.value.Name, lang.value) || pkg.value.Identifier
})
const displayName = computed(() => {
  if (!pkg.value) return ''
  return formatString3(pkg.value.Name, lang.value) || pkg.value.Identifier
})
const creatorName = computed(() => {
  if (!pkg.value) return ''
  return getPackageCreatorName(pkg.value, lang.value)
})
const detailUrl = computed(() => {
  if (!pkg.value) return ''
  return buildRegPackageUrl(pkg.value.ID)
})

// --- 封面图 ---
const thumbStep = ref(0)
const thumbCandidates = computed<string[]>(() => {
  if (!pkg.value) return []
  const result: string[] = []
  for (const raw of [pkg.value.ThumbnailLQ, pkg.value.Thumbnail]) {
    const trimmed = raw?.trim()
    if (trimmed && !result.includes(trimmed)) result.push(trimmed)
  }
  return result
})
const activeThumb = computed(() => thumbCandidates.value[thumbStep.value] ?? null)
function handleThumbError() {
  thumbStep.value += 1
}

// --- 复制 ---
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined
async function handleCopy() {
  if (!searchName.value) return
  try {
    await navigator.clipboard.writeText(searchName.value)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copied.value = false }, 1500)
  } catch {
    // clipboard API 不可用时静默降级
  }
}

let abortController: AbortController | null = null

async function loadPackage(id: number) {
  abortController?.abort()
  abortController = new AbortController()
  loading.value = true
  errorKind.value = null
  pkg.value = null

  try {
    pkg.value = await fetchPackageById(id, abortController.signal)
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return
    if (err instanceof ApiNotFoundError) {
      errorKind.value = 'not_found'
    } else {
      errorKind.value = 'network'
    }
  } finally {
    loading.value = false
  }
}

function tryAutoDeepLink() {
  if (!inBrowser || !deepLinkUrl.value) return
  // 仅在 Android 移动浏览器环境下尝试隐形 iframe 唤起，避免桌面端弹框
  const ua = navigator.userAgent.toLowerCase()
  if (!ua.includes('android')) return
  if (isInAppBrowser.value) return
  try {
    const iframe = document.createElement('iframe')
    iframe.style.display = 'none'
    iframe.src = deepLinkUrl.value
    document.body.appendChild(iframe)
    setTimeout(() => { iframe.remove() }, 3000)
  } catch {
    // 静默忽略
  }
}

onMounted(() => {
  // UA 检测
  if (inBrowser) {
    const ua = navigator.userAgent
    isInAppBrowser.value = /MicroMessenger|QQ\//i.test(ua)
  }

  // 解析 token
  const params = inBrowser ? new URLSearchParams(window.location.search) : null
  const rawToken = params?.get('t') ?? null
  const result = parseInstallToken(rawToken)
  tokenResult.value = result

  if (result.ok) {
    loadPackage(result.packageId).then(() => {
      tryAutoDeepLink()
    })
  } else {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  abortController?.abort()
  clearTimeout(copyTimer)
})

function handleRetry() {
  if (tokenResult.value?.ok) {
    void loadPackage(tokenResult.value.packageId)
  }
}
</script>

<template>
  <div class="min-h-[calc(100svh-3rem)] flex flex-col bg-background text-foreground">
    <main class="flex-1">
      <div class="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        <!-- 微信/QQ 内置浏览器提示条 -->
        <div
          v-if="isInAppBrowser"
          class="bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle class="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span class="leading-relaxed">{{ t.install.wechatQqTip }}</span>
        </div>

        <!-- Token 解析失败：无效链接 -->
        <div
          v-if="tokenResult && !tokenResult.ok && tokenResult.code === 'missing'"
          class="border border-border bg-card p-6 sm:p-8 space-y-4"
        >
          <div class="flex items-start gap-3">
            <AlertTriangle class="size-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <h1 class="text-base font-semibold text-foreground">{{ t.install.errorInvalidLink }}</h1>
              <p class="mt-1.5 text-sm text-muted-foreground leading-relaxed">{{ t.install.errorInvalidLinkDesc }}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <Button as-child variant="outline" size="sm" class="rounded-none">
              <a :href="localePath"><Home class="size-3.5" /><span>{{ t.install.goHome }}</span></a>
            </Button>
            <Button as-child variant="outline" size="sm" class="rounded-none">
              <a :href="catalogUrl"><span>{{ t.install.browseCatalog }}</span><ArrowRight class="size-3.5" /></a>
            </Button>
          </div>
        </div>

        <div
          v-else-if="tokenResult && !tokenResult.ok && tokenResult.code === 'malformed'"
          class="border border-border bg-card p-6 sm:p-8 space-y-4"
        >
          <div class="flex items-start gap-3">
            <AlertTriangle class="size-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <h1 class="text-base font-semibold text-foreground">{{ t.install.errorInvalidLink }}</h1>
              <p class="mt-1.5 text-sm text-muted-foreground leading-relaxed">{{ t.install.errorInvalidLinkDesc }}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <Button as-child variant="outline" size="sm" class="rounded-none">
              <a :href="localePath"><Home class="size-3.5" /><span>{{ t.install.goHome }}</span></a>
            </Button>
            <Button as-child variant="outline" size="sm" class="rounded-none">
              <a :href="catalogUrl"><span>{{ t.install.browseCatalog }}</span><ArrowRight class="size-3.5" /></a>
            </Button>
          </div>
        </div>

        <div
          v-else-if="tokenResult && !tokenResult.ok && tokenResult.code === 'unsupported_platform'"
          class="border border-border bg-card p-6 sm:p-8 space-y-4"
        >
          <div class="flex items-start gap-3">
            <AlertTriangle class="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h1 class="text-base font-semibold text-foreground">{{ t.install.errorUnsupportedPlatform }}</h1>
              <p class="mt-1.5 text-sm text-muted-foreground leading-relaxed">{{ t.install.errorUnsupportedPlatformDesc }}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <Button as-child variant="outline" size="sm" class="rounded-none">
              <a :href="catalogUrl"><span>{{ t.install.browseCatalog }}</span><ArrowRight class="size-3.5" /></a>
            </Button>
          </div>
        </div>

        <!-- Token 解析成功 -> 加载线路数据 -->
        <template v-else-if="tokenResult?.ok">
          <!-- 骨架加载态 -->
          <div v-if="loading" class="space-y-5">
            <div class="border border-border bg-card p-3.5 flex items-center gap-3.5">
              <Skeleton class="w-24 h-[60px] shrink-0" />
              <div class="flex-1 space-y-2">
                <Skeleton class="h-4 w-3/4" />
                <Skeleton class="h-3 w-1/3" />
              </div>
            </div>
            <div class="space-y-3">
              <Skeleton class="h-10 w-full" />
              <Skeleton class="h-10 w-full" />
            </div>
          </div>

          <!-- API 404 -->
          <div
            v-else-if="errorKind === 'not_found'"
            class="border border-border bg-card p-6 sm:p-8 space-y-4"
          >
            <div class="flex items-start gap-3">
              <AlertTriangle class="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h1 class="text-base font-semibold text-foreground">{{ t.install.errorNotFound }}</h1>
                <p class="mt-1.5 text-sm text-muted-foreground leading-relaxed">{{ t.install.errorNotFoundDesc }}</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <Button as-child variant="outline" size="sm" class="rounded-none">
                <a :href="localePath"><Home class="size-3.5" /><span>{{ t.install.goHome }}</span></a>
              </Button>
              <Button as-child variant="outline" size="sm" class="rounded-none">
                <a :href="catalogUrl"><span>{{ t.install.browseCatalog }}</span><ArrowRight class="size-3.5" /></a>
              </Button>
            </div>
          </div>

          <!-- 网络异常 -->
          <div
            v-else-if="errorKind === 'network'"
            class="border border-border bg-card p-6 sm:p-8 space-y-4"
          >
            <div class="flex items-start gap-3">
              <AlertTriangle class="size-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <h1 class="text-base font-semibold text-foreground">{{ t.install.errorNetwork }}</h1>
                <p class="mt-1.5 text-sm text-muted-foreground leading-relaxed">{{ t.install.errorNetworkDesc }}</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="outline" size="sm" class="rounded-none cursor-pointer" @click="handleRetry">
                <RefreshCw class="size-3.5" /><span>{{ t.install.retryButton }}</span>
              </Button>
            </div>
            <!-- 网络异常时仍保留下载 APK 入口，确保用户不被彻底阻断 -->
            <div class="border-t border-border pt-4 mt-4">
              <Button as-child class="w-full rounded-none h-10 font-medium">
                <a :href="ENV.apkDownloadUrl" target="_blank" rel="noopener">
                  <Download class="size-4" /><span>{{ t.install.downloadApk }}</span>
                </a>
              </Button>
            </div>
          </div>

          <!-- 成功加载线路信息 -->
          <template v-else-if="pkg">
            <!-- 目标线路名片 -->
            <div class="border border-border bg-card p-3.5 flex items-center gap-3.5">
              <div class="w-24 h-[60px] shrink-0 overflow-hidden bg-muted/60 ring-1 ring-inset ring-foreground/10">
                <img
                  v-if="activeThumb"
                  :src="activeThumb"
                  :alt="displayName"
                  loading="lazy"
                  decoding="async"
                  class="size-full object-cover"
                  @error="handleThumbError"
                />
                <div v-else class="size-full flex items-center justify-center bg-muted/50" aria-hidden="true">
                  <ImageOff class="size-6 text-muted-foreground/35" />
                </div>
              </div>
              <div class="flex-1 min-w-0 space-y-0.5">
                <h1 class="text-sm font-medium text-foreground truncate">{{ displayName }}</h1>
                <p v-if="creatorName" class="text-xs text-muted-foreground truncate">{{ creatorName }}</p>
              </div>
              <a
                :href="detailUrl"
                class="inline-flex items-center gap-1 text-xs text-primary hover:underline underline-offset-4 shrink-0"
              >
                <span>{{ t.install.viewDetail }}</span>
                <ExternalLink class="size-3" />
              </a>
            </div>

            <!-- 核心操作面板 -->
            <div class="space-y-4">
              <p class="text-sm text-muted-foreground leading-relaxed">
                {{ t.install.introPrefix }}{{ t.install.introSuffix }}
              </p>

              <!-- 主 CTA：下载客户端 -->
              <Button as-child class="w-full rounded-none h-10 font-medium">
                <a :href="ENV.apkDownloadUrl" target="_blank" rel="noopener">
                  <Download class="size-4" /><span>{{ t.install.downloadApk }}</span>
                </a>
              </Button>

              <!-- 次 CTA：在客户端中打开 -->
              <Button
                v-if="deepLinkUrl"
                as-child
                variant="outline"
                class="w-full rounded-none h-10 bg-background font-medium"
              >
                <a :href="deepLinkUrl">
                  <span>{{ t.install.openInClient }}</span>
                  <ArrowRight class="size-4 text-muted-foreground" />
                </a>
              </Button>

              <!-- 兜底搜索名 -->
              <div
                v-if="searchName"
                class="border border-border bg-muted/25 px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div class="min-w-0">
                  <span class="text-muted-foreground">{{ t.install.fallbackHint }}</span>
                  <code class="ml-1.5 px-1.5 py-0.5 bg-muted text-foreground font-mono text-xs select-all">{{ searchName }}</code>
                </div>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline underline-offset-4 shrink-0 cursor-pointer"
                  @click="handleCopy"
                >
                  <Check v-if="copied" class="size-3" />
                  <Clipboard v-else class="size-3" />
                  <span>{{ copied ? t.install.copiedButton : t.install.copyButton }}</span>
                </button>
              </div>
            </div>
          </template>
        </template>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>
