import { ENV, buildWikiDocUrl } from './env'
import { sanitizeWikiHtml } from './sanitize'

export interface String3 {
  Local: string
  English: string
  Tag: string
}

export interface Author {
  Name: String3
  Email?: string
  Homepage?: string
}

export interface Uploader {
  ID: number
  Name: String3
  Email?: string
  Homepage?: string
}

export interface PackageSummary {
  ID: number
  CreatedAt: string
  UpdatedAt: string
  Identifier: string
  Name: String3
  UploaderID: number
  Uploader?: Uploader | null
  Author?: Author | null
  Homepage?: string
  Thumbnail?: string
  ThumbnailLQ?: string
  Platforms: string[] | null
}

export interface SiteStats {
  time: number
  userCount: number
  downloadCount: number
  packageCount: number
  runningDays: string | number
}

export function formatString3(value: String3 | null | undefined, lang: string): string {
  if (!value) return ''
  const local = value.Local?.trim() ?? ''
  const english = value.English?.trim() ?? ''
  if (lang.startsWith('zh')) {
    return local || english
  }
  return english || local
}

export function getPackageCreatorName(pkg: PackageSummary, lang: string): string {
  const authorName = formatString3(pkg.Author?.Name, lang)
  if (authorName) return authorName
  const uploaderName = formatString3(pkg.Uploader?.Name, lang)
  if (uploaderName) return uploaderName
  return ''
}

export async function fetchSiteStats(signal?: AbortSignal): Promise<SiteStats> {
  const res = await fetch(`${ENV.interactRootUrl}/bcs-ugc/statapi.php`, {
    signal,
    headers: {
      Accept: 'application/json, text/plain, */*',
    },
  })
  if (!res.ok) {
    throw new Error(`Failed to fetch site stats: ${res.status}`)
  }
  // statapi.php returns Content-Type: text/html, so parse JSON from text explicitly
  const text = await res.text()
  return JSON.parse(text) as SiteStats
}

export async function fetchFeaturedPackages(
  limit = 6,
  signal?: AbortSignal,
): Promise<PackageSummary[]> {
  const end = Math.max(0, limit - 1)
  const url = `${ENV.apiRootUrl}/packages?platform=%2B`
  const res = await fetch(url, {
    signal,
    headers: {
      Accept: 'application/json',
      Range: `packages=0-${end}`,
    },
  })
  if (!res.ok) {
    throw new Error(`Failed to fetch packages: ${res.status}`)
  }
  const data = (await res.json()) as unknown
  return Array.isArray(data) ? (data as PackageSummary[]) : []
}

export interface PackageDetail extends PackageSummary {
  Description?: string
  Files?: Array<{
    ID: number
    Platform: string
    Version: string
    Size: string
    FetchURL?: string
  }> | null
}

export class ApiNotFoundError extends Error {
  constructor(message = 'Not found') {
    super(message)
    this.name = 'ApiNotFoundError'
  }
}

export async function fetchPackageById(
  id: number,
  signal?: AbortSignal,
): Promise<PackageDetail> {
  const url = `${ENV.apiRootUrl}/packages/${id}`
  const res = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (res.status === 404) {
    throw new ApiNotFoundError()
  }
  if (!res.ok) {
    throw new Error(`Failed to fetch package: ${res.status}`)
  }
  return (await res.json()) as PackageDetail
}

export interface WikiDocResult {
  html: string
  sourceUrl: string
  isEmpty: boolean
}

async function fetchSingleWikiDoc(
  lang: string,
  topic: string,
  signal?: AbortSignal,
): Promise<WikiDocResult> {
  const sourceUrl = buildWikiDocUrl(lang, topic)
  const exportUrl = `${sourceUrl}?do=export_xhtmlbody`
  const res = await fetch(exportUrl, {
    signal,
    headers: {
      Accept: 'text/html, text/plain, */*',
    },
  })
  if (!res.ok) {
    throw new Error(`Failed to fetch wiki doc: ${res.status}`)
  }
  const rawHtml = await res.text()
  const html = sanitizeWikiHtml(rawHtml)
  return {
    html,
    sourceUrl,
    isEmpty: html.length === 0,
  }
}

export async function fetchWikiDoc(
  lang: string,
  topic: string,
  signal?: AbortSignal,
): Promise<WikiDocResult> {
  const primary = await fetchSingleWikiDoc(lang, topic, signal)
  if (!primary.isEmpty || lang.startsWith('zh')) {
    return primary
  }
  return fetchSingleWikiDoc('zh-CN', topic, signal)
}
