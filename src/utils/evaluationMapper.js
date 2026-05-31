import { OSS_PUBLIC_BASE } from '@/config/api'
import { formatApiDateTime } from '@/utils/orderMapper'

/** 与 POST /upload 返回、数据库实际存储一致（Access Key l9p5sj9x → 桶路径 l9p5sj9x-jzmanager） */
export const EVALUATION_OSS_BUCKET = 'l9p5sj9x-jzmanager'

const SEALOS_PUBLIC_HOST = 'objectstorageapi.hzh.sealos.run'

/**
 * 评价图片 URL 解析（独立实现，不修改 media.js，避免影响分类/轮播）
 * @param {string | null | undefined} url
 */
export function resolveEvaluationImageUrl(url) {
  const s = String(url || '').trim()
  if (!s) return ''
  if (/^(data:|blob:)/i.test(s)) return s

  const bucketPath = `/${EVALUATION_OSS_BUCKET}`

  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s)
      if (u.hostname.includes(SEALOS_PUBLIC_HOST)) {
        if (u.pathname.includes('/l9p5sj9x/uploads/') && !u.pathname.includes(`${bucketPath}/`)) {
          const path = u.pathname.replace('/l9p5sj9x/uploads/', `${bucketPath}/uploads/`)
          return `${OSS_PUBLIC_BASE}${path}`
        }
        return s
      }
      if (u.pathname.includes('/uploads/')) {
        let path = u.pathname.slice(u.pathname.indexOf('/uploads/'))
        if (!path.startsWith(`${bucketPath}/`)) path = `${bucketPath}${path}`
        return `${OSS_PUBLIC_BASE}${path}`
      }
    } catch {
      /* ignore */
    }
    return s
  }

  let path = s.startsWith('/') ? s : `/${s}`
  if (path.includes('/uploads/') && path.indexOf('/uploads/') > 0) {
    path = path.slice(path.indexOf('/uploads/'))
  }
  if (path.startsWith('/uploads/') && !path.startsWith(`${bucketPath}/`)) {
    path = `${bucketPath}${path}`
  } else if (path.startsWith('/l9p5sj9x/')) {
    path = path.replace('/l9p5sj9x/', `${bucketPath}/`)
  } else if (!path.startsWith(bucketPath)) {
    path = `${bucketPath}${path.startsWith('/') ? path : `/${path}`}`
  }
  return `${OSS_PUBLIC_BASE}${path}`
}

/**
 * @typedef {import('@/api/evaluation').ApiEvaluation} ApiEvaluation
 */

/**
 * @typedef {{
 *   id: string
 *   user: string
 *   rating: number
 *   content: string
 *   date: string
 *   images: string[]
 * }} ServiceReviewItem
 */

/**
 * @typedef {{
 *   id: string
 *   reviewId: string
 *   orderId?: string
 *   orderNo: string
 *   rating: number
 *   content: string
 *   images: string[]
 *   createdAt: string
 *   userName: string
 *   providerName: string
 *   serverName: string
 *   serviceName: string
 *   status: number
 *   statusText: string
 * }} AdminEvaluationRow
 */

/**
 * 兼容后端 images 为数组、JSON 字符串、逗号分隔或单路径
 * @param {unknown} raw
 * @returns {string[]}
 */
export function normalizeEvaluationImagePaths(raw) {
  if (raw == null) return []
  if (Array.isArray(raw)) {
    return raw.flatMap((item) => normalizeEvaluationImagePaths(item))
  }
  if (typeof raw === 'object') {
    const o = /** @type {{ url?: string, path?: string }} */ (raw)
    const u = o.url || o.path
    return u ? normalizeEvaluationImagePaths(u) : []
  }
  const s = String(raw).trim()
  if (!s) return []
  if (s.startsWith('[')) {
    try {
      return normalizeEvaluationImagePaths(JSON.parse(s))
    } catch {
      /* 非 JSON */
    }
  }
  if (s.includes(',')) {
    return s
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
  }
  return [s]
}

/**
 * @param {ApiEvaluation | Record<string, unknown>} row
 */
export function extractEvaluationImagesFromRow(row) {
  const r = /** @type {Record<string, unknown>} */ (row)
  const fromImages = normalizeEvaluationImagePaths(r.images)
  if (fromImages.length) return fromImages
  for (const key of ['imageUrls', 'imageList', 'imageUrl', 'image']) {
    const list = normalizeEvaluationImagePaths(r[key])
    if (list.length) return list
  }
  return []
}

/** @param {unknown} paths */
export function mapEvaluationImages(paths) {
  return normalizeEvaluationImagePaths(paths)
    .map((p) => resolveEvaluationImageUrl(p))
    .filter((p) => p && p.startsWith('http'))
}

/**
 * @param {ApiEvaluation} row
 * @returns {ServiceReviewItem}
 */
export function mapApiEvaluationToServiceReview(row) {
  return {
    id: String(row.id),
    user: row.userName || '用户',
    rating: row.rating ?? 5,
    content: row.content || '',
    date: (row.createdAt || '').slice(0, 10),
    images: mapEvaluationImages(extractEvaluationImagesFromRow(row)),
  }
}

/**
 * @param {ApiEvaluation} row
 * @returns {AdminEvaluationRow}
 */
export function mapApiEvaluationToAdminRow(row) {
  const id = String(row.id)
  return {
    id,
    reviewId: id,
    orderId: row.orderId != null ? String(row.orderId) : '',
    orderNo: row.orderNo != null ? String(row.orderNo) : row.orderId != null ? String(row.orderId) : '—',
    rating: row.rating ?? 0,
    content: row.content || '',
    images: mapEvaluationImages(extractEvaluationImagesFromRow(row)),
    createdAt: formatApiDateTime(row.createdAt),
    userName: row.userName || '',
    providerName: row.serverName || '',
    serverName: row.serverName || '',
    serviceName: row.serviceName || '',
    status: row.status ?? 1,
    statusText: row.status === 0 ? '隐藏' : '显示',
  }
}

/** @param {ApiEvaluation} row */
export function mapApiEvaluationToStaffRow(row) {
  return mapApiEvaluationToAdminRow(row)
}

export const evaluationStatusOptions = [
  { label: '显示', value: '1' },
  { label: '隐藏', value: '0' },
]

/** @param {number | string | ''} filterValue */
export function evaluationFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  const n = Number(filterValue)
  if (n === 0 || n === 1) return n
  return undefined
}

/** @param {number} status */
export function evaluationStatusTagType(status) {
  return status === 1 ? 'success' : 'info'
}
