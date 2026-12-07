const stripTrailingSlash = (url: string) => url.replace(/\/+$/, '')

export const ENV = {
  siteUrl: stripTrailingSlash(import.meta.env.VITE_SITE_URL ?? 'https://bvecs.zbx1425.cn'),
  regFrontendUrl: stripTrailingSlash(
    import.meta.env.VITE_REG_FRONTEND_URL ?? 'https://reg.bvecs.zbx1425.cn',
  ),
  apiRootUrl: stripTrailingSlash(
    import.meta.env.VITE_API_ROOT_URL ?? 'https://api.bvecs.zbx1425.cn/v1',
  ),
  docRootUrl: stripTrailingSlash(
    import.meta.env.VITE_DOC_ROOT_URL ?? 'https://wiki.zbx1425.cn',
  ),
  interactRootUrl: stripTrailingSlash(
    import.meta.env.VITE_INTERACT_ROOT_URL ?? 'https://interact.bvecs.zbx1425.cn',
  ),
  apkDownloadUrl: stripTrailingSlash(
    import.meta.env.VITE_APK_DOWNLOAD_URL ?? 'https://static.zbx1425.cn/bvecs/bcs-apk',
  ),
  androidAdEnabled: import.meta.env.VITE_ANDROID_AD_ENABLED === 'true',
} as const

export function buildRegUrl(hashPath: string): string {
  const normalized = hashPath.startsWith('/') ? hashPath : `/${hashPath}`
  return `${ENV.regFrontendUrl}/#${normalized}`
}

export function buildRegPackageUrl(packageId: number): string {
  return buildRegUrl(`/packages/${packageId}`)
}

export function buildWikiDocUrl(lang: string, topic: string): string {
  if (lang.startsWith('zh')) {
    return `${ENV.docRootUrl}/bcs-doc:${topic}`
  }
  return `${ENV.docRootUrl}/${lang}:bcs-doc:${topic}`
}

export function buildApkBadgeUrl(title: string): string {
  return `${ENV.apkDownloadUrl}/badge.php?title=${encodeURIComponent(title)}`
}
