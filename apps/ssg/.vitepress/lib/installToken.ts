export interface TokenOk {
  ok: true
  platform: string
  packageId: number
}

export interface TokenError {
  ok: false
  code: 'missing' | 'malformed' | 'unsupported_platform'
}

export type TokenResult = TokenOk | TokenError

/**
 * 解析 /install/?t=... 中的 Base64 token。
 *
 * 旧版 PHP 规则：token = base64_encode(platformPrefix + packageId)
 * 例如 base64("hm123") = "aG0xMjM="
 *
 * 兼容 URL-safe Base64（将 - 替换为 + ，将 _ 替换为 /）以及缺失末尾 = 号。
 */
export function parseInstallToken(raw: string | null | undefined): TokenResult {
  if (!raw || !raw.trim()) {
    return { ok: false, code: 'missing' }
  }

  let base64 = raw.trim()
  // URL-safe Base64 -> standard
  base64 = base64.replace(/-/g, '+').replace(/_/g, '/')
  // Pad to multiple of 4
  while (base64.length % 4 !== 0) {
    base64 += '='
  }

  let decoded: string
  try {
    decoded = atob(base64)
  } catch {
    return { ok: false, code: 'malformed' }
  }

  if (decoded.length < 3) {
    return { ok: false, code: 'malformed' }
  }

  const platform = decoded.slice(0, 2)
  const idStr = decoded.slice(2)
  const packageId = parseInt(idStr, 10)

  if (!Number.isFinite(packageId) || packageId <= 0) {
    return { ok: false, code: 'malformed' }
  }

  if (platform !== 'hm') {
    return { ok: false, code: 'unsupported_platform' }
  }

  return { ok: true, platform, packageId }
}
