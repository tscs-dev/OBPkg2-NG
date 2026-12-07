<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useData } from 'vitepress'
import { ArrowRight, ArrowUpRight, Download, ExternalLink, ImageOff } from '@lucide/vue'
import { getMessages } from '../i18n'
import {
  ENV,
  buildApkBadgeUrl,
  buildRegPackageUrl,
  buildRegUrl,
  buildWikiDocUrl,
} from '../lib/env'
import {
  fetchFeaturedPackages,
  formatString3,
  getPackageCreatorName,
  type PackageSummary,
} from '../lib/api'
import { parseTemplate } from '../lib/i18nTemplate'
import { Button } from './ui/button'
import { Separator } from './ui/separator'
import { Skeleton } from './ui/skeleton'
import SiteStatsGrid from './SiteStatsGrid.vue'
import PlatformMiniBadge from './PlatformMiniBadge.vue'
import SiteFooter from './SiteFooter.vue'

const FEATURED_LIMIT = 6

const { lang, localeIndex } = useData()
const t = computed(() => getMessages(lang.value))

const catalogUrl = computed(() => buildRegUrl('/packages'))
const creatorLoginUrl = computed(() => buildRegUrl('/auth/login'))
const uploadGuideUrl = computed(() => buildWikiDocUrl(lang.value, 'start'))
const apkBadgeUrl = computed(() => buildApkBadgeUrl(t.value.landing.badgeTitle))

const gplPath = computed(() => {
  const prefix = localeIndex.value === 'root' ? 'zh-CN' : localeIndex.value
  return `/${prefix}/gplv3`
})

const badgeFailed = ref(false)
const packages = ref<PackageSummary[]>([])
const packagesLoading = ref(true)
const packagesFailed = ref(false)
const thumbStep = reactive<Record<number, number>>({})

let abortController: AbortController | null = null

function getThumbCandidates(pkg: PackageSummary): string[] {
  const result: string[] = []
  for (const raw of [pkg.ThumbnailLQ, pkg.Thumbnail]) {
    const trimmed = raw?.trim()
    if (trimmed && !result.includes(trimmed)) {
      result.push(trimmed)
    }
  }
  return result
}

function getActiveThumb(pkg: PackageSummary): string | null {
  const candidates = getThumbCandidates(pkg)
  const idx = thumbStep[pkg.ID] ?? 0
  return candidates[idx] ?? null
}

function handleThumbError(pkgId: number) {
  thumbStep[pkgId] = (thumbStep[pkgId] ?? 0) + 1
}

function getPackageTitle(pkg: PackageSummary): string {
  return formatString3(pkg.Name, lang.value) || pkg.Identifier
}

function getPackageCreator(pkg: PackageSummary): string {
  return getPackageCreatorName(pkg, lang.value)
}

onMounted(async () => {
  abortController = new AbortController()
  try {
    packages.value = await fetchFeaturedPackages(FEATURED_LIMIT, abortController.signal)
  } catch (err) {
    if ((err as { name?: string })?.name !== 'AbortError') {
      packagesFailed.value = true
    }
  } finally {
    packagesLoading.value = false
  }
})

onBeforeUnmount(() => {
  abortController?.abort()
})
</script>

<template>
  <div class="min-h-[calc(100svh-3rem)] flex flex-col bg-background text-foreground">
    <main class="flex-1">
      <!-- Band 1: 非对称功能入口首屏（下载与平台运行数据同屏呈现） -->
      <section class="bg-muted/35 border-b border-border">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 lg:py-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start lg:items-center">
            <!-- 左栏：核心定位与下载入口 -->
            <div class="lg:col-span-7 min-w-0">
              <h1
                class="text-2xl sm:text-[32px] font-semibold tracking-tight leading-[1.2] text-foreground text-balance"
              >
                {{ t.landing.headline }}
              </h1>

              <p class="mt-3 text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-[50ch]">
                {{ t.landing.summary }}
              </p>

              <div class="mt-6 flex flex-wrap items-center gap-3">
                <Button as-child class="rounded-none h-10 px-5 font-medium">
                  <a :href="ENV.apkDownloadUrl" target="_blank" rel="noopener">
                    <Download class="size-4" />
                    <span>{{ t.landing.downloadApk }}</span>
                  </a>
                </Button>

                <Button
                  as-child
                  variant="outline"
                  class="rounded-none h-10 px-4 bg-background font-medium"
                >
                  <a :href="catalogUrl">
                    <span>{{ t.landing.browseCatalog }}</span>
                    <ArrowUpRight class="size-4 text-muted-foreground" />
                  </a>
                </Button>
              </div>

              <div
                class="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-muted-foreground"
              >
                <img
                    v-if="!badgeFailed"
                    :src="apkBadgeUrl"
                    :alt="t.landing.badgeTitle"
                    class="h-7 w-auto opacity-90"
                    decoding="async"
                    @error="badgeFailed = true"
                  />
              </div>
              <div
                class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-muted-foreground"
              >
                <span>{{ t.landing.metaLicense }}</span>
                <span class="hidden sm:inline text-border" aria-hidden="true">|</span>
                <span>{{ t.landing.metaPlatforms }}</span>
              </div>
            </div>

            <!-- 右栏：铁路时刻表式 2x2 运行数据铭牌 -->
            <div class="lg:col-span-5 min-w-0">
              <SiteStatsGrid />
            </div>
          </div>
        </div>
      </section>

      <!-- Band 2: 近期活跃线路橱窗（以真实作品内容替代营销卡片） -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div class="flex items-baseline justify-between gap-4 mb-4">
          <h2 class="text-base font-semibold tracking-tight text-foreground">
            {{ t.landing.recentHeading }}
          </h2>
          <a
            :href="catalogUrl"
            class="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline underline-offset-4 shrink-0"
          >
            <span>{{ t.landing.viewAllPackages }}</span>
            <ArrowRight class="size-3.5" />
          </a>
        </div>

        <!-- 骨架加载态 -->
        <div
          v-if="packagesLoading"
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border"
        >
          <div
            v-for="i in FEATURED_LIMIT"
            :key="`skeleton-${i}`"
            class="border-r border-b border-border bg-background flex flex-col"
          >
            <Skeleton class="aspect-[16/10] w-full" />
            <div class="p-3.5 space-y-2">
              <Skeleton class="h-4 w-3/4" />
              <div class="flex items-center justify-between gap-2">
                <Skeleton class="h-3 w-1/3" />
                <Skeleton class="h-4 w-7" />
              </div>
            </div>
          </div>
        </div>

        <!-- 异常或空态：克制单行降级 -->
        <div
          v-else-if="packagesFailed || packages.length === 0"
          class="border border-border bg-muted/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
        >
          <span>{{ t.landing.recentFallback }}</span>
          <a
            :href="catalogUrl"
            class="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline underline-offset-4"
          >
            <span>{{ t.landing.viewAllPackages }}</span>
            <ArrowRight class="size-3.5" />
          </a>
        </div>

        <!-- 实时线路网格（严格只展示封面、名称、作者与平台标识） -->
        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border"
        >
          <a
            v-for="pkg in packages"
            :key="pkg.ID"
            :href="buildRegPackageUrl(pkg.ID)"
            class="group border-r border-b border-border bg-background hover:bg-muted/40 transition-colors flex flex-col min-w-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
          >
            <div class="relative aspect-[16/10] w-full overflow-hidden bg-muted/60 border-b border-border">
              <img
                v-if="getActiveThumb(pkg)"
                :src="getActiveThumb(pkg)!"
                :alt="getPackageTitle(pkg)"
                loading="lazy"
                decoding="async"
                class="size-full object-cover transition-opacity duration-200 group-hover:opacity-95"
                @error="handleThumbError(pkg.ID)"
              />
              <div
                v-else
                class="size-full flex items-center justify-center bg-muted/50"
                aria-hidden="true"
              >
                <ImageOff class="size-8 text-muted-foreground/35" />
              </div>
            </div>

            <div class="p-3.5 flex flex-col gap-1.5 min-w-0">
              <h3
                class="text-sm font-medium leading-snug text-foreground group-hover:text-primary transition-colors truncate"
              >
                {{ getPackageTitle(pkg) }}
              </h3>

              <div class="flex items-center justify-between gap-2 min-w-0">
                <span class="text-xs text-muted-foreground truncate">
                  {{ getPackageCreator(pkg) || '—' }}
                </span>
                <PlatformMiniBadge :platforms="pkg.Platforms" />
              </div>
            </div>
          </a>
        </div>
      </section>

      <!-- Band 3: 快速上手与创作者/版权区（非对称双栏） -->
      <section class="border-t border-border">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0">
            <!-- 左栏：编号安装流程 -->
            <div class="lg:col-span-7 lg:pr-10 lg:border-r lg:border-border min-w-0">
              <h2 class="text-base font-semibold tracking-tight text-foreground mb-4">
                {{ t.landing.quickStartHeading }}
              </h2>

              <ol class="divide-y divide-border border-t border-b border-border">
                <li
                  v-for="step in t.landing.steps"
                  :key="step.num"
                  class="py-3.5 flex items-baseline gap-4"
                >
                  <span class="font-mono text-xs font-semibold text-primary tabular-nums shrink-0">
                    {{ step.num }}
                  </span>
                  <div class="min-w-0 space-y-0.5">
                    <p class="text-sm font-medium text-foreground">
                      {{ step.title }}
                    </p>
                    <p class="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {{ step.detail }}
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            <!-- 右栏：创作者上传与开源/版权须知 -->
            <div class="lg:col-span-5 lg:pl-10 flex flex-col gap-6 min-w-0">
              <div>
                <h2 class="text-base font-semibold tracking-tight text-foreground">
                  {{ t.landing.uploadHeading }}
                </h2>
                <p class="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {{ t.landing.uploadBody }}
                </p>
                <div class="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  <a
                    :href="uploadGuideUrl"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex items-center gap-1 font-medium text-primary hover:underline underline-offset-4"
                  >
                    <span>{{ t.landing.uploadTutorial }}</span>
                    <ExternalLink class="size-3.5" />
                  </a>
                  <a
                    :href="creatorLoginUrl"
                    class="inline-flex items-center gap-1 text-foreground/85 hover:text-primary hover:underline underline-offset-4 transition-colors"
                  >
                    <span>{{ t.landing.creatorPortal }}</span>
                    <ArrowUpRight class="size-3.5 text-muted-foreground" />
                  </a>
                </div>
              </div>

              <Separator />

              <div>
                <h2 class="text-base font-semibold tracking-tight text-foreground">
                  {{ t.landing.licenseHeading }}
                </h2>
                <p class="mt-2 text-sm text-muted-foreground leading-relaxed">
                  <template v-for="(seg, i) in parseTemplate(t.landing.licenseSoftware)" :key="i">
                    <a
                      v-if="seg.type === 'gplLink'"
                      :href="gplPath"
                      class="text-primary hover:underline underline-offset-4"
                    >{{ t.landing.licenseGplLink }}</a>
                    <a
                      v-else-if="seg.type === 'githubLink'"
                      href="https://github.com/tscs-dev/BCSClientAndroid"
                      target="_blank"
                      rel="noopener"
                      class="text-primary hover:underline underline-offset-4"
                    >{{ t.landing.licenseGithubLink }}</a>
                    <template v-else>{{ seg.text }}</template>
                  </template>
                </p>
                <p class="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {{ t.landing.licenseContentNotice }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Band 4: 紧凑页脚 -->
    <SiteFooter />
  </div>
</template>
