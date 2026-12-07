export interface TemplateSegment {
  type: 'text' | string
  text?: string
}

/**
 * 将含 `{slotName}` 占位符的 i18n 模板字符串解析为段落数组，
 * 供 Vue 模板的 v-for 渲染具名链接/组件，
 * 避免在标签前后硬编码空格（CJK 助词紧贴链接）。
 */
export function parseTemplate(template: string): TemplateSegment[] {
  const regex = /\{(\w+)\}/g
  const segments: TemplateSegment[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(template)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: template.slice(lastIndex, match.index) })
    }
    segments.push({ type: match[1] })
    lastIndex = regex.lastIndex
  }
  if (lastIndex < template.length) {
    segments.push({ type: 'text', text: template.slice(lastIndex) })
  }
  return segments
}
