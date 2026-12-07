<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import CustomToolbar from '../components/CustomToolbar.vue'
import CompactAndroidToolbar from '../components/CompactAndroidToolbar.vue'

const { frontmatter } = useData()
const isAndroidCompact = computed(() => frontmatter.value.shell === 'android-compact')
</script>

<template>
  <div :style="isAndroidCompact ? { '--vp-layout-top-height': '44px' } : undefined">
    <DefaultTheme.Layout>
      <template #layout-top>
        <CompactAndroidToolbar v-if="isAndroidCompact" />
        <CustomToolbar v-else />
      </template>
    </DefaultTheme.Layout>
  </div>
</template>
