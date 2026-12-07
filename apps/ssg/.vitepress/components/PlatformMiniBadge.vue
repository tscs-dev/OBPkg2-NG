<script setup lang="ts">
import { computed } from 'vue'
import { cn } from 'cn'

interface PlatformMeta {
  id: string
  name: string
  shortCode: string
  color: string
}

const KNOWN_PLATFORMS: Record<string, PlatformMeta> = {
  hmmsim: {
    id: 'hmmsim',
    name: 'Hmmsim 2',
    shortCode: 'H2',
    color: '#569E7B',
  },
  openbve: {
    id: 'openbve',
    name: 'OpenBVE',
    shortCode: 'OB',
    color: '#636363',
  },
}

interface Props {
  platforms?: string[] | null
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  platforms: null,
})

const resolved = computed<PlatformMeta[]>(() => {
  const seen = new Set<string>()
  const result: PlatformMeta[] = []
  for (const raw of props.platforms ?? []) {
    const key = raw.trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    const known = KNOWN_PLATFORMS[key]
    if (known) {
      result.push(known)
    } else {
      result.push({
        id: key,
        name: raw.trim(),
        shortCode: (raw.trim().slice(0, 2) || '??').toUpperCase(),
        color: '#737373',
      })
    }
  }
  return result.sort((a, b) => (a.id > b.id ? 1 : -1))
})
</script>

<template>
  <div v-if="resolved.length > 0" :class="cn('inline-flex items-center gap-1 shrink-0', props.class)">
    <span
      v-for="meta in resolved"
      :key="meta.id"
      :title="meta.name"
      class="inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-mono font-semibold leading-none tracking-tight text-white select-none whitespace-nowrap"
      :style="{ backgroundColor: meta.color }"
    >
      {{ meta.shortCode }}
    </span>
  </div>
</template>
