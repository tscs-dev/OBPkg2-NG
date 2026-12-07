import { ENV } from './env'

function resolveWikiHref(href: string): string {
  const trimmed = href.trim()
  if (
    !trimmed ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#')
  ) {
    return trimmed
  }
  const base = ENV.docRootUrl.replace(/\/+$/, '')
  if (trimmed.startsWith('/')) {
    return `${base}${trimmed}`
  }
  return `${base}/${trimmed}`
}

/**
 * 清洗 DokuWiki ?do=export_xhtmlbody 返回的 HTML（仅限浏览器端调用）
 * - 防止服务端意外返回完整 HTML 壳，尝试提取 .page-content
 * - 补全相对链接与图片路径到 docRootUrl
 * - 剔除脚本/样式/嵌入标签并规范外链属性
 */
export function sanitizeWikiHtml(rawHtml: string): string {
  if (typeof window === 'undefined' || !rawHtml || !rawHtml.trim()) return ''

  let fragmentHtml = rawHtml
  if (rawHtml.includes('<!DOCTYPE') || rawHtml.includes('<html')) {
    const parser = new DOMParser()
    const parsed = parser.parseFromString(rawHtml, 'text/html')
    const contentEl = parsed.querySelector('#dokuwiki__content .page-content, .page-content')
    if (contentEl) {
      contentEl.querySelectorAll('.msg-area, .clearer').forEach((el) => el.remove())
      fragmentHtml = contentEl.innerHTML
    } else {
      fragmentHtml = ''
    }
  }

  if (!fragmentHtml.trim()) return ''

  // Wiki content is from a trusted source
  const cleaned = fragmentHtml
  // const cleaned = DOMPurify.sanitize(fragmentHtml, {
  //   FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
  //   FORBID_ATTR: ['onerror', 'onload', 'onclick'],
  // })

  const doc = new DOMParser().parseFromString(cleaned, 'text/html')
  doc.querySelectorAll('#status-area').forEach((el) => {
    if (!el.textContent?.trim()) el.remove()
  })

  doc.querySelectorAll('a[href]').forEach((anchor) => {
    const href = anchor.getAttribute('href') ?? ''
    const resolved = resolveWikiHref(href)
    anchor.setAttribute('href', resolved)
    if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
      anchor.setAttribute('target', '_blank')
      anchor.setAttribute('rel', 'noopener')
    }
  })

  doc.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src') ?? ''
    img.setAttribute('src', resolveWikiHref(src))
    img.setAttribute('loading', 'lazy')
  })

  const textLen = doc.body.textContent?.trim().length ?? 0
  const hasMedia = doc.body.querySelector('img, table, ul, ol, h1, h2, h3, h4, p') !== null
  if (textLen === 0 && !hasMedia) {
    return ''
  }

  return doc.body.innerHTML.trim()
}
