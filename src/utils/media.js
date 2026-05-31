import { OSS_BUCKET, OSS_PUBLIC_BASE } from '@/config/api'

/**
 * 将上传接口或数据库中的路径转为 Sealos 对象存储可访问 URL
 * @param {string | null | undefined} url
 */
export function resolveMediaUrl(url) {
  if (!url) return ''
  const s = String(url).trim()
  if (!s) return ''
  if (/^(https?:|data:|blob:)/i.test(s)) return s

  let path = s.startsWith('/') ? s : `/${s}`
  const bucketPrefix = OSS_BUCKET ? `/${OSS_BUCKET}` : ''
  if (bucketPrefix && path.startsWith('/uploads/') && !path.startsWith(`${bucketPrefix}/`)) {
    path = `${bucketPrefix}${path}`
  }
  return `${OSS_PUBLIC_BASE}${path}`
}

/**
 * 上传接口返回的地址：优先保留完整 OSS URL（与服务分类/家政服务一致）
 * @param {string} url
 */
export function uploadResultToStoragePath(url) {
  const s = String(url || '').trim()
  if (!s) return ''
  if (/^https?:\/\//i.test(s)) return s
  if (s.startsWith('/uploads/')) return s
  if (s.startsWith('uploads/')) return `/${s}`
  if (s.startsWith('/')) return s
  return `/${s}`
}
