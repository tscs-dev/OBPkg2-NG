<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { cn } from 'cn'
import { getMessages } from '../i18n'
import { fetchSiteStats, type SiteStats } from '../lib/api'
import { Skeleton } from './ui/skeleton'

interface Props {
  compact?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  compact: false,
})

const { lang } = useData()
const t = computed(() => getMessages(lang.value))

const stats = ref<SiteStats | null>(null)
const loading = ref(true)
let abortController: AbortController | null = null

const numberFormatter = computed(() => new Intl.NumberFormat(lang.value || 'zh-CN'))

const isEnglish = computed(() => (lang.value || '').startsWith('en'))

const formattedDownloads = computed(() => {
  if (!stats.value) return null
  const count = Number(stats.value.downloadCount)
  if (!Number.isFinite(count)) return null
  if (count >= 10_000) {
    if (isEnglish.value) {
      return {
        value: String(Math.floor(count / 1000)),
        unit: ',000+',
      }
    }
    return {
      value: (count / 10_000).toFixed(1),
      unit: t.value.stats.unitTenThousand,
    }
  }
  return {
    value: numberFormatter.value.format(count),
    unit: t.value.stats.unitTimes,
  }
})

const formattedUsers = computed(() => {
  if (!stats.value) return null
  const count = Number(stats.value.userCount)
  if (!Number.isFinite(count)) return null
  return numberFormatter.value.format(count)
})

const formattedPackages = computed(() => {
  if (!stats.value) return null
  const count = Number(stats.value.packageCount)
  if (!Number.isFinite(count)) return null
  return numberFormatter.value.format(count)
})

const formattedOperating = computed(() => {
  if (!stats.value) return null
  const totalDays = Number(stats.value.runningDays)
  if (!Number.isFinite(totalDays) || totalDays < 0) return null
  const years = Math.floor(totalDays / 365)
  const days = Math.floor(totalDays % 365)
  return { years, days }
})

onMounted(async () => {
  abortController = new AbortController()
  try {
    stats.value = await fetchSiteStats(abortController.signal)
  } catch {
    // Graceful fallback: cells display '—' without disturbing page layout
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  abortController?.abort()
})
</script>

<template>
  <div :class="cn('border border-border bg-background', props.class)">
    <dl class="grid grid-cols-2 gap-px bg-border">
      <!-- 1. 累计提供下载 -->
      <div
        :class="
          cn(
            'bg-background flex flex-col justify-between gap-1.5 min-w-0',
            compact ? 'p-3.5' : 'p-4 sm:p-5',
          )
        "
      >
        <dt class="text-xs text-muted-foreground truncate">
          {{ t.stats.downloads }}
        </dt>
        <dd
          :class="
            cn(
              'font-semibold tracking-tight leading-none text-foreground tabular-nums flex items-baseline gap-1',
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[28px]',
            )
          "
        >
          <Skeleton v-if="loading" class="h-7 w-24" />
          <template v-else-if="formattedDownloads">
            <span>{{ formattedDownloads.value }}</span>
            <span class="text-xs sm:text-sm font-normal text-muted-foreground">
              {{ formattedDownloads.unit }}
            </span>
          </template>
          <span v-else class="text-muted-foreground">—</span>
        </dd>
      </div>

      <!-- 2. 累计用户 -->
      <div
        :class="
          cn(
            'bg-background flex flex-col justify-between gap-1.5 min-w-0',
            compact ? 'p-3.5' : 'p-4 sm:p-5',
          )
        "
      >
        <dt class="text-xs text-muted-foreground truncate">
          {{ t.stats.users }}
        </dt>
        <dd
          :class="
            cn(
              'font-semibold tracking-tight leading-none text-foreground tabular-nums flex items-baseline gap-1',
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[28px]',
            )
          "
        >
          <Skeleton v-if="loading" class="h-7 w-20" />
          <template v-else-if="formattedUsers">
            <span>{{ formattedUsers }}</span>
            <span class="text-xs sm:text-sm font-normal text-muted-foreground">
              {{ t.stats.unitUsers }}
            </span>
          </template>
          <span v-else class="text-muted-foreground">—</span>
        </dd>
      </div>

      <!-- 3. 收录线路包 -->
      <div
        :class="
          cn(
            'bg-background flex flex-col justify-between gap-1.5 min-w-0',
            compact ? 'p-3.5' : 'p-4 sm:p-5',
          )
        "
      >
        <dt class="text-xs text-muted-foreground truncate">
          {{ t.stats.packages }}
        </dt>
        <dd
          :class="
            cn(
              'font-semibold tracking-tight leading-none text-foreground tabular-nums flex items-baseline gap-1',
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[28px]',
            )
          "
        >
          <Skeleton v-if="loading" class="h-7 w-16" />
          <template v-else-if="formattedPackages">
            <span>{{ formattedPackages }}</span>
            <span class="text-xs sm:text-sm font-normal text-muted-foreground">
              {{ t.stats.unitPackages }}
            </span>
          </template>
          <span v-else class="text-muted-foreground">—</span>
        </dd>
      </div>

      <!-- 4. 持续运行 -->
      <div
        :class="
          cn(
            'bg-background flex flex-col justify-between gap-1.5 min-w-0',
            compact ? 'p-3.5' : 'p-4 sm:p-5',
          )
        "
      >
        <dt class="text-xs text-muted-foreground truncate">
          {{ t.stats.operating }}
        </dt>
        <dd
          :class="
            cn(
              'font-semibold tracking-tight leading-none text-foreground tabular-nums flex items-baseline gap-1 flex-wrap',
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[28px]',
            )
          "
        >
          <Skeleton v-if="loading" class="h-7 w-24" />
          <template v-else-if="formattedOperating">
            <template v-if="formattedOperating.years > 0">
              <span>{{ formattedOperating.years }}</span>
              <span class="text-xs sm:text-sm font-normal text-muted-foreground">
                {{ t.stats.unitYears }}
              </span>
            </template>
            <span>{{ formattedOperating.days }}</span>
            <span class="text-xs sm:text-sm font-normal text-muted-foreground">
              {{ t.stats.unitDays }}
            </span>
          </template>
          <span v-else class="text-muted-foreground">—</span>
        </dd>
      </div>
    </dl>
  </div>
</template>
