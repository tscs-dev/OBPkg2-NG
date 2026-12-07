import { defineConfig, HeadConfig, loadEnv, type ConfigEnv } from 'vitepress'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

// Evaluated before Vite loads .env files. loadEnv does not write process.env.
const envDir = fileURLToPath(new URL('..', import.meta.url))

const localeConfigs = [
  { key: 'en', code: 'en', lang: 'en', label: 'English', title: 'HSRoutes', 
    description: 'HSRoutes is dedicated to providing a comprehensive and user-friendly online content platform for creators and users in the train simulation community.' },
  { key: 'zh-CN', code: 'zh-CN', lang: 'zh-Hans', label: '简体中文', title: 'HSRoutes', 
    description: 'HSRoutes 致力于为模拟列车社区的创作者和用户提供全面且易用的在线内容平台。' },
  { key: 'zh', code: 'zh', lang: 'zh-Hant', label: '繁體中文', title: 'HSRoutes', 
    description: 'HSRoutes 致力於為模擬列車社群的創作者和使用者提供全面且易用的線上內容平台。' },
  { key: 'ja', code: 'ja', lang: 'ja', label: '日本語', title: 'HSRoutes', 
    description: 'HSRoutesは、列車シミュレーションコミュニティのクリエイターとユーザーに包括的で使いやすいオンラインコンテンツプラットフォームを提供します。' },
  { key: 'ko', code: 'ko', lang: 'ko', label: '한국어', title: 'HSRoutes', 
    description: 'HSRoutes는 열차 시뮬레이션 커뮤니티의 크리에이터와 사용자에게 종합적이고 사용하기 쉬운 온라인 콘텐츠 플랫폼을 제공합니다.' },
] as const

const LOCALES = ['en', 'zh-CN', 'ja', 'ko'] as const

export default ({ mode }: ConfigEnv) => {
  const SITE_URL = loadEnv(mode, envDir).VITE_SITE_URL
  if (!SITE_URL) throw new Error('VITE_SITE_URL is missing.')

  return defineConfig({
    title: 'HSRoutes',
    description: 'HSRoutes is dedicated to providing a comprehensive and user-friendly online content platform for creators and users in the train simulation community.',
    appearance: false,

    locales: Object.fromEntries(
      localeConfigs.map(({ key, lang, label, title, description }) => [
        key,
        { label, lang, title, description },
      ])
    ),

    sitemap: {
      hostname: SITE_URL,
    },


    transformPageData(pageData, ctx) {
      // 跳过 404 页面
      if (pageData.relativePath === '404.md') return
  
      // 将 relativePath 转为与 sitemap 一致的干净路径
      // 例: "en/index.md" -> "/en/", "en/guide.md" -> "/en/guide"
      const routePath = '/' + pageData.relativePath
        .replace(/(^|\/)index\.md$/, '$1')
        .replace(/\.md$/, '')
  
      const head: HeadConfig[] = [
        // 1. 自指 canonical（所有页面都必须有）
        ['link', { rel: 'canonical', href: `${SITE_URL}${routePath}` }],
      ]
  
      // 2. 如果是语言目录下的页面，生成对应的 hreflang
      const matchedLocale = LOCALES.find(
        (loc) => routePath === `/${loc}/` || routePath.startsWith(`/${loc}/`)
      )
  
      if (matchedLocale) {
        // 去掉语言前缀，得到共同后缀，如 "/" 或 "/guide"
        const subPath = routePath.slice(matchedLocale.length + 1) // "/" 或 "/guide"
        const relMdSuffix = pageData.relativePath.slice(matchedLocale.length + 1)
  
        for (const loc of LOCALES) {
          // 仅当目标语言存在对应 md 文件时才输出 hreflang，避免指向 404
          const targetFile = path.join(ctx.siteConfig.srcDir, loc, relMdSuffix)
          if (fs.existsSync(targetFile)) {
            head.push([
              'link',
              { rel: 'alternate', hreflang: loc, href: `${SITE_URL}/${loc}${subPath}` },
            ])
          }
        }
  
        // x-default 指向默认英文版（若根目录 / 总是 302 跳转，指向 /en/ 更稳妥）
        const enFile = path.join(ctx.siteConfig.srcDir, 'en', relMdSuffix)
        if (fs.existsSync(enFile)) {
          head.push([
            'link',
            { rel: 'alternate', hreflang: 'x-default', href: `${SITE_URL}/en${subPath}` },
          ])
        }
      }
  
      pageData.frontmatter.head ??= []
      pageData.frontmatter.head.push(...head)
    },

    themeConfig: {
      i18nRouting: true,
    },

    vite: {
      plugins: [tailwindcss()],
      resolve: {
        alias: {
          '@': fileURLToPath(new URL('.', import.meta.url)),
        },
      },
    },
  })
}
