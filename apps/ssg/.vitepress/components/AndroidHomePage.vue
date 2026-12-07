<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { ExternalLink, Upload } from '@lucide/vue'
import { getMessages } from '../i18n'
import { buildWikiDocUrl } from '../lib/env'
import WikiAnnouncementPanel from './WikiAnnouncementPanel.vue'
import AndroidAdSlot from './AndroidAdSlot.vue'
import SiteStatsGrid from './SiteStatsGrid.vue'
import SiteFooter from './SiteFooter.vue'

const { lang, localeIndex } = useData()
const t = computed(() => getMessages(lang.value))

const uploadGuideUrl = computed(() => buildWikiDocUrl(lang.value, 'start'))
const gplPath = computed(() => {
  const prefix = localeIndex.value === 'root' ? 'zh-CN' : localeIndex.value
  return `/${prefix}/gplv3`
})
</script>

<template>
  <main class="min-h-[calc(100svh-2.75rem)] bg-background text-foreground">
    <div class="max-w-2xl mx-auto px-3.5 sm:px-5 py-4 sm:py-5 flex flex-col gap-4">
      <!-- 4. 开发联络、上传入口与开源版权须知 -->
      <section class="border border-border bg-card divide-y divide-border text-sm
        -mx-3.5 -sm:mx-5 -mt-4 -sm:mt-5">
        <!-- 开发与联络 -->
        <div class="p-3.5 text-muted-foreground leading-relaxed">
          {{ t.android.creditPrefix }}
          <a
            href="https://www.zbx1425.cn"
            target="_blank"
            rel="noopener"
            class="font-medium text-foreground hover:text-primary hover:underline underline-offset-4"
          >
            Zbx1425
          </a>
          {{ t.android.creditMid }}
          <span class="font-medium text-foreground">bvecs.zbx1425.cn</span>{{ t.android.creditContactPrefix }}
          <a
            href="mailto:support@zbx1425.cn"
            class="text-primary hover:underline underline-offset-4"
          >
            support@zbx1425.cn
          </a>{{ t.android.creditSuffix }}
        </div>

        <!-- 创作者上传入口 -->
        <a
          :href="uploadGuideUrl"
          target="_blank"
          rel="noopener"
          class="px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-muted/40 transition-colors"
        >
          <span class="flex items-center gap-2 min-w-0 text-sm font-semibold tracking-tight text-foreground">
            <Upload class="size-3.5 text-muted-foreground shrink-0" />
            <span class="truncate">{{ t.android.uploadRowTitle }}</span>
          </span>
          <span class="inline-flex items-center gap-1 text-xs font-medium text-primary shrink-0">
            <span>{{ t.android.uploadRowAction }}</span>
            <ExternalLink class="size-3" />
          </span>
        </a>
      </section>

      <!-- 1. 站点公告（置顶优先显示；旧版失效 uptime 表格已移除） -->
      <WikiAnnouncementPanel class="-mx-3.5 -sm:mx-5 -mt-4" topic="status" />

      <!-- 2. 预留广告位（由 VITE_ANDROID_AD_ENABLED 控制，默认关闭时零 DOM 输出） -->
      <AndroidAdSlot />

      <!-- 3. 平台运行数据（2x2 紧凑铭牌） -->
      <SiteStatsGrid compact />

      <!-- 4. 开发联络、上传入口与开源版权须知 -->
      <section class="border border-border bg-card divide-y divide-border text-xs sm:text-sm">
        <!-- 开发与联络 -->
        <div class="p-3.5 text-muted-foreground leading-relaxed">
          {{ t.android.creditPrefix }}
          <a
            href="https://www.zbx1425.cn"
            target="_blank"
            rel="noopener"
            class="font-medium text-foreground hover:text-primary hover:underline underline-offset-4"
          >
            Zbx1425
          </a>
          {{ t.android.creditMid }}
          <span class="font-medium text-foreground">bvecs.zbx1425.cn</span>{{ t.android.creditContactPrefix }}
          <a
            href="mailto:support@zbx1425.cn"
            class="text-primary hover:underline underline-offset-4"
          >
            support@zbx1425.cn
          </a>{{ t.android.creditSuffix }}
        </div>

        <!-- 创作者上传入口 -->
        <a
          :href="uploadGuideUrl"
          target="_blank"
          rel="noopener"
          class="px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-muted/40 transition-colors"
        >
          <span class="flex items-center gap-2 min-w-0 font-medium text-foreground">
            <Upload class="size-3.5 text-muted-foreground shrink-0" />
            <span class="truncate">{{ t.android.uploadRowTitle }}</span>
          </span>
          <span class="inline-flex items-center gap-1 text-xs font-medium text-primary shrink-0">
            <span>{{ t.android.uploadRowAction }}</span>
            <ExternalLink class="size-3" />
          </span>
        </a>

        <!-- 开源协议与线路版权须知 -->
        <div class="p-3.5 space-y-1.5 text-xs text-muted-foreground leading-relaxed">
          <p>
            {{ t.android.licensePrefix }}
            <a
              :href="gplPath"
              class="text-primary hover:underline underline-offset-4"
            >
              {{ t.android.licenseGplLink }}
            </a>
            {{ t.android.licenseMid }}{{ t.android.licenseContentNotice }}
          </p>
        </div>
      </section>
    </div>
  </main>

  <SiteFooter />
</template>
