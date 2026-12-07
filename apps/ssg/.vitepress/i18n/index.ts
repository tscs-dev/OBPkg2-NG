import en from './en'
import zhCN from './zh-CN'
import zh from './zh'
import ja from './ja'
import ko from './ko'

export type SiteMessages = typeof zhCN

function withFallback(partial: { brand: SiteMessages['brand']; nav: SiteMessages['nav'] }): SiteMessages {
  return {
    ...zhCN,
    ...partial,
  }
}

export const messages: Record<string, SiteMessages> = {
  'zh-CN': zhCN,
  zh: withFallback(zh),
  en: withFallback(en),
  ja: withFallback(ja),
  ko: withFallback(ko),
}

export const SUPPORTED_LOCALES = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh', label: '繁體中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
] as const

export function getMessages(lang: string): SiteMessages {
  if (lang.startsWith('zh-Hans') || lang === 'zh-CN') return messages['zh-CN']
  if (lang.startsWith('zh')) return messages.zh
  return messages[lang] ?? messages.en
}
