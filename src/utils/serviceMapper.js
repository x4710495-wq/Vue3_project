import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/service').ApiService} ApiService
 * @typedef {import('@/data/adminServicesStore').AdminServiceItem} AdminServiceItem
 */

/** @param {string | undefined} description */
export function splitServiceDescription(description) {
  const d = (description || '').trim()
  if (!d) return { desc: '', detail: '' }
  const parts = d.split(/\n\n+/)
  if (parts.length >= 2) {
    return { desc: parts[0].trim(), detail: parts.slice(1).join('\n\n').trim() }
  }
  const lines = d.split('\n')
  if (lines.length > 1) {
    return { desc: lines[0].trim(), detail: lines.slice(1).join('\n').trim() }
  }
  return { desc: d.length > 120 ? `${d.slice(0, 120)}…` : d, detail: d }
}

/** @param {string} desc @param {string} detail */
export function joinServiceDescription(desc, detail) {
  const short = (desc || '').trim()
  const long = (detail || '').trim()
  if (short && long) {
    if (long === short || long.startsWith(short)) return long
    return `${short}\n\n${long}`
  }
  return long || short
}

/**
 * @param {ApiService} row
 * @returns {AdminServiceItem}
 */
export function mapApiServiceToAdmin(row) {
  const id = String(row.id)
  const { desc, detail } = splitServiceDescription(row.description)
  const images = (row.images || []).map((u) => resolveMediaUrl(u))
  const cover = resolveMediaUrl(row.coverImage || images[0] || '')

  return {
    adminId: id,
    id,
    categoryId: row.categoryId,
    categoryName: row.categoryName || '',
    category: String(row.categoryId ?? ''),
    title: row.name || '',
    desc,
    detail,
    cover,
    images,
    seed: `svc-${id}`,
    price: Number(row.price) || 0,
    unit: row.unit || '次',
    status: row.status === 1 ? 'on_shelf' : 'off_shelf',
    views: row.viewCount ?? 0,
    comments: 0,
    favorites: row.favoriteCount ?? 0,
    sales: row.saleCount ?? 0,
    reviews: (row.evaluations || []).map((e) => {
      const { mapApiEvaluationToServiceReview } = require('@/utils/evaluationMapper')
      return mapApiEvaluationToServiceReview(e)
    }),
  }
}

/** @param {AdminServiceItem} item */
export function mapAdminServiceToApiBody(item) {
  const body = {
    categoryId: Number(item.categoryId ?? item.category),
    name: item.title.trim(),
    price: Number(item.price) || 0,
    unit: (item.unit || '次').trim(),
    description: joinServiceDescription(item.desc, item.detail),
    status: item.status === 'on_shelf' ? 1 : 0,
  }
  if (item.cover) body.coverImage = item.cover
  if (item.images?.length) body.images = item.images
  return body
}

/** @param {'on_shelf' | 'off_shelf'} status */
export function shelfStatusToApi(status) {
  return status === 'on_shelf' ? 1 : 0
}
