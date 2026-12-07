<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useData } from 'vitepress'
import { getMessages } from '../i18n'
import { ENV } from '../lib/env'

const AD_CLIENT = 'ca-pub-1682966994740630'
const AD_SLOT = '8080952497'
const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

const { lang } = useData()
const t = computed(() => getMessages(lang.value))
const enabled = ENV.androidAdEnabled

onMounted(() => {
  if (!enabled || typeof window === 'undefined') return

  if (!document.querySelector(`script[src="${ADSENSE_SCRIPT_SRC}"]`)) {
    const script = document.createElement('script')
    script.async = true
    script.src = ADSENSE_SCRIPT_SRC
    script.crossOrigin = 'anonymous'
    document.head.appendChild(script)
  }

  try {
    ;(window.adsbygoogle = window.adsbygoogle || []).push({})
  } catch {
    // Ignore AdSense push errors in blocked or offline WebView environments
  }
})
</script>

<template>
  <section
    v-if="enabled"
    class="border border-border bg-card p-3.5 space-y-2"
    aria-label="Advertisement"
  >
    <p class="text-[11px] text-muted-foreground leading-snug">
      {{ t.ad.disclaimer }}
    </p>
    <div class="min-h-[100px]">
      <ins
        class="adsbygoogle"
        style="display: block; text-align: center"
        data-ad-layout="in-article"
        data-ad-format="fluid"
        :data-ad-client="AD_CLIENT"
        :data-ad-slot="AD_SLOT"
      />
    </div>
  </section>
</template>
