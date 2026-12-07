<script setup lang="ts">
import SiteFooter from './SiteFooter.vue'
</script>

<template>
  <div class="min-h-[calc(100dvh-var(--vp-layout-top-height))] flex flex-col">
    <article
      class="prose prose-site content-page-prose flex-1 w-full max-w-5xl mx-auto px-6 pt-10 pb-16"
    >
      <slot />
    </article>
    <SiteFooter />
  </div>
</template>
