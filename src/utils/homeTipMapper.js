import { formatApiDateTime } from '@/utils/orderMapper'
import { resolveMediaUrl, uploadResultToStoragePath } from '@/utils/media'

/**
 * @typedef {import('@/api/homeTip').ApiHomeTip} ApiHomeTip
 */

/**
 * @typedef {{
 *   id: string
 *   title: string
 *   intro: string
 *   cover: string
 *   coverImage: string
 *   content: string
 *   views: number
 *   publishedAt: string
 *   seed: string
 * }} UserHomeTipItem
 */

/**
 * @typedef {UserHomeTipItem & {
 *   desc: string
 *   paragraphs: string[]
 * }} UserHomeTipDetail
 */

/**
 * @typedef {{
 *   id: string
 *   adminId: string
 *   title: string
 *   intro: string
 *   cover: string
 *   coverImage: string
 *   content: string
 *   views: number
 *   status: number
 *   statusText: string
 *   publishedAt: string
 *   createdAt: string
 *   updatedAt: string
 * }} AdminHomeTipRow
 */

/** @param {string} url */
export function uploadResultToHomeTipImagePath(url) {
  return uploadResultToStoragePath(url)
}

/**
 * @param {ApiHomeTip} row
 * @returns {UserHomeTipItem}
 */
export function mapApiHomeTipToUserItem(row) {
  const id = String(row.id)
  const coverImage = row.coverImage || ''
  return {
    id,
    title: row.title || '',
    intro: row.summary || '',
    cover: resolveMediaUrl(coverImage),
    coverImage,
    content: row.content || '',
    views: Number(row.viewCount) || 0,
    publishedAt: formatApiDateTime(row.publishedAt),
    seed: id,
  }
}

/**
 * @param {ApiHomeTip} row
 * @returns {UserHomeTipDetail}
 */
export function mapApiHomeTipToUserDetail(row) {
  const base = mapApiHomeTipToUserItem(row)
  return {
    ...base,
    desc: base.intro,
    content: row.content || '',
    paragraphs: htmlToParagraphs(row.content || ''),
  }
}

/**
 * @param {ApiHomeTip} row
 * @returns {AdminHomeTipRow}
 */
export function mapApiHomeTipToAdminRow(row) {
  const id = String(row.id)
  const coverImage = row.coverImage || ''
  const status = row.status ?? 1
  return {
    id,
    adminId: id,
    title: row.title || '',
    intro: row.summary || stripHtml(row.content || '').slice(0, 120),
    cover: resolveMediaUrl(coverImage),
    coverImage,
    content: row.content || '',
    views: Number(row.viewCount) || 0,
    status,
    statusText: status === 1 ? '已发布' : '草稿',
    publishedAt: formatApiDateTime(row.publishedAt),
    createdAt: formatApiDateTime(row.createdAt),
    updatedAt: formatApiDateTime(row.updatedAt),
  }
}

export const homeTipStatusOptions = [
  { label: '已发布', value: '1' },
  { label: '草稿', value: '0' },
]

/** @param {string | number | ''} filterValue */
export function homeTipFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  const n = Number(filterValue)
  if (n === 0 || n === 1) return n
  return undefined
}

/** @param {number} status */
export function homeTipStatusTagType(status) {
  return status === 1 ? 'success' : 'info'
}

/** @param {string | { cover?: string; coverImage?: string; id?: string; seed?: string }} tip */
export function tipCoverUrl(tip) {
  if (!tip) return ''
  if (typeof tip === 'object') {
    if (tip.cover) return tip.cover
    return resolveMediaUrl(tip.coverImage || '')
  }
  return resolveMediaUrl(String(tip))
}

export function htmlToParagraphs(html) {
  if (!html) return []
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .trim()
  return text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function paragraphsToHtml(paragraphs) {
  const escapeHtml = (text) =>
    String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  return paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')
}

function stripHtml(html) {
  return String(html)
    .replace(/<[^>]+>/g, '')
    .trim()
}
