<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  ArrowRight,
  ExternalLink,
  Loader2,
  RefreshCw,
} from '@lucide/vue'
import FormPanel from '@/components/form/FormPanel.vue'
import { useWikiDocQuery } from '@/queries/portal'
import { buildWikiDocUrl, type SupportedLocale } from '@/api/portal'
import { usePreferencesStore } from '@/stores/preferences'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const preferences = usePreferencesStore()

const isCreateMode = computed(() => route.name === 'package-new-notice')

const packageId = computed<number | null>(() => {
  if (isCreateMode.value) return null
  const raw = String(route.params.id ?? '')
  if (!/^\d+$/.test(raw)) return null
  const num = Number.parseInt(raw, 10)
  return num > 0 ? num : null
})

const annLocale = computed(() => preferences.locale as SupportedLocale)
const annQuery = useWikiDocQuery(annLocale, 'ann-uploader')
const annFallbackQuery = useWikiDocQuery('zh-CN', 'ann-uploader')

const effectiveQuery = computed(() => {
  if (annLocale.value === 'zh-CN' || annLocale.value === 'zh-TW') return annQuery
  if (!annQuery.isSuccess.value) return annQuery
  if (!annQuery.data.value?.isEmpty) return annQuery
  return annFallbackQuery
})

const annUrl = computed(
  () => effectiveQuery.value.data.value?.sourceUrl ?? buildWikiDocUrl(annLocale.value, 'ann-uploader'),
)

function goToInfo() {
  if (isCreateMode.value) {
    void router.push('/packages/new/info')
  } else if (packageId.value) {
    void router.push(`/packages/${packageId.value}/edit/info`)
  }
}
</script>

<template>
  <div class="space-y-5">
    <!-- 创作者公告 -->
    <FormPanel :title="t('packageEdit.notice.title')">
      <template #header-extra>
        <div class="flex items-center gap-2 shrink-0">
          <span
            v-if="effectiveQuery.isFetching.value"
            class="inline-flex items-center gap-1 text-[11px] text-muted-foreground"
          >
            <Loader2 class="size-3 animate-spin text-primary" />
            <span>{{ t('home.fetchingWiki') }}</span>
          </span>
          <a
            :href="annUrl"
            target="_blank"
            class="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            :title="t('home.openOnWiki')"
          >
            <ExternalLink class="size-3" />
          </a>
        </div>
      </template>

      <div class="p-3.5 text-sm">
        <div v-if="effectiveQuery.isPending.value" class="space-y-2.5">
          <Skeleton class="h-4 w-1/3 rounded-none" />
          <Skeleton class="h-3.5 w-full rounded-none" />
          <Skeleton class="h-3.5 w-11/12 rounded-none" />
          <Skeleton class="h-3.5 w-4/5 rounded-none" />
          <Skeleton class="h-3.5 w-2/3 rounded-none" />
        </div>

        <div
          v-else-if="effectiveQuery.isError.value && !effectiveQuery.data.value?.html"
          class="flex flex-col items-start gap-2.5 text-muted-foreground"
        >
          <p class="leading-relaxed">{{ t('home.wikiErrorDesc') }}</p>
          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="xs"
              class="rounded-none cursor-pointer"
              @click="() => effectiveQuery.refetch()"
            >
              <RefreshCw class="size-3" />
              <span>{{ t('common.retry') }}</span>
            </Button>
            <a
              :href="annUrl"
              target="_blank"
              class="text-[11px] text-primary hover:underline underline-offset-4"
            >
              {{ t('home.openOnWiki') }}
            </a>
          </div>
        </div>

        <div
          v-else-if="effectiveQuery.data.value?.isEmpty"
          class="flex flex-col items-start gap-2 text-muted-foreground"
        >
          <p class="leading-relaxed">{{ t('home.wikiEmptyDesc') }}</p>
          <a
            :href="annUrl"
            target="_blank"
            class="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4"
          >
            <span>{{ t('home.openOnWiki') }}</span>
            <ExternalLink class="size-3" />
          </a>
        </div>

        <div
          v-else-if="effectiveQuery.data.value?.html"
          class="prose prose-sm max-w-none wiki-prose text-sm leading-relaxed"
          v-html="effectiveQuery.data.value.html"
        />
      </div>
    </FormPanel>

    <!-- 确认操作 -->
    <FormPanel>
      <template #footer>
        <div />
        <Button
          class="rounded-none cursor-pointer"
          :disabled="effectiveQuery.isPending.value"
          @click="goToInfo"
        >
          <span>{{ t('common.confirm') }}</span>
          <ArrowRight class="size-3.5" />
        </Button>
      </template>
    </FormPanel>
  </div>
</template>
