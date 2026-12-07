<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { ExternalLink, Megaphone, RefreshCw } from '@lucide/vue'
import { getMessages } from '../i18n'
import { buildWikiDocUrl } from '../lib/env'
import { fetchWikiDoc, type WikiDocResult } from '../lib/api'
import { Button } from './ui/button'
import { Skeleton } from './ui/skeleton'
import { ClassValue, cn } from 'cn'

interface Props {
  class?: ClassValue,
  topic?: string
}

const props = withDefaults(defineProps<Props>(), {
  topic: 'status',
})

const { lang } = useData()
const t = computed(() => getMessages(lang.value))

const doc = ref<WikiDocResult | null>(null)
const loading = ref(true)
const error = ref(false)
let abortController: AbortController | null = null

const sourceUrl = computed(() => doc.value?.sourceUrl ?? buildWikiDocUrl(lang.value, props.topic))
const shouldRender = computed(() => loading.value || error.value || (doc.value !== null && !doc.value.isEmpty))

async function loadAnnouncement() {
  abortController?.abort()
  abortController = new AbortController()
  loading.value = true
  error.value = false

  try {
    doc.value = await fetchWikiDoc(lang.value, props.topic, abortController.signal)
  } catch (err) {
    if ((err as { name?: string })?.name !== 'AbortError') {
      error.value = true
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void loadAnnouncement()
})

onBeforeUnmount(() => {
  abortController?.abort()
})
</script>

<template>
  <section v-if="shouldRender" :class="cn('border border-border bg-card', props.class)">
    <header
      class="px-3.5 py-2 bg-muted/35 flex items-center justify-between gap-2"
    >
      <div class="flex items-center gap-2 min-w-0">
        <Megaphone class="size-3.5 text-muted-foreground shrink-0" />
        <h1 class="text-sm font-semibold tracking-tight text-foreground truncate">
          {{ t.announcement.title }}
        </h1>
      </div>

      <a
        :href="sourceUrl"
        target="_blank"
        rel="noopener"
        class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
        :title="t.announcement.openOnWiki"
      >
        <span class="sr-only">{{ t.announcement.openOnWiki }}</span>
        <ExternalLink class="size-3.5" />
      </a>
    </header>

    <div class="p-3.5 text-sm">
      <div v-if="loading" class="space-y-2.5">
        <Skeleton class="h-4 w-2/5" />
        <Skeleton class="h-3.5 w-full" />
        <Skeleton class="h-3.5 w-11/12" />
        <Skeleton class="h-3.5 w-3/4" />
      </div>

      <div
        v-else-if="error"
        class="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-muted-foreground"
      >
        <span>{{ t.announcement.loadError }}</span>
        <div class="flex items-center gap-3 shrink-0">
          <Button
            variant="outline"
            size="xs"
            class="rounded-none cursor-pointer"
            @click="loadAnnouncement"
          >
            <RefreshCw class="size-3" />
            <span>{{ t.announcement.retry }}</span>
          </Button>
          <a
            :href="sourceUrl"
            target="_blank"
            rel="noopener"
            class="text-xs text-primary hover:underline underline-offset-4"
          >
            {{ t.announcement.openOnWiki }}
          </a>
        </div>
      </div>

      <div
        v-else-if="doc?.html"
        class="prose prose-sm prose-site wiki-prose max-w-none text-sm leading-relaxed"
        v-html="doc.html"
      />
    </div>
  </section>
</template>
