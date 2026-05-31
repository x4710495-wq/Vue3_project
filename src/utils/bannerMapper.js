import { formatApiDateTime } from '@/utils/orderMapper'
import { resolveMediaUrl, uploadResultToStoragePath } from '@/utils/media'

/**
 * @typedef {import('@/api/banner').ApiBanner} ApiBanner
 */

/**
 * @typedef {{
 *   id: string
 *   imageUrl: string
 *   image: string
 *   sortOrder: number
 * }} CarouselBannerItem
 */

/**
 * @typedef {{
 *   id: string
 *   imageUrl: string
 *   image: string
 *   sortOrder: number
 *   status: number
 *   statusText: string
 *   createdAt: string
 *   updatedAt: string
 * }} AdminBannerRow
 */

/** @param {string} url */
export function uploadResultToBannerImagePath(url) {
  return uploadResultToStoragePath(url)
}

/**
 * @param {ApiBanner} row
 * @returns {CarouselBannerItem}
 */
export function mapApiBannerToCarousel(row) {
  const imageUrl = row.imageUrl || ''
  return {
    id: String(row.id),
    imageUrl,
    image: resolveMediaUrl(imageUrl),
    sortOrder: Number(row.sortOrder) || 0,
  }
}

/**
 * @param {ApiBanner} row
 * @returns {AdminBannerRow}
 */
export function mapApiBannerToAdminRow(row) {
  const imageUrl = row.imageUrl || ''
  const status = row.status ?? 1
  return {
    id: String(row.id),
    imageUrl,
    image: resolveMediaUrl(imageUrl),
    sortOrder: Number(row.sortOrder) || 0,
    status,
    statusText: status === 1 ? '显示' : '隐藏',
    createdAt: formatApiDateTime(row.createdAt),
    updatedAt: formatApiDateTime(row.updatedAt),
  }
}

export const bannerStatusOptions = [
  { label: '显示', value: '1' },
  { label: '隐藏', value: '0' },
]

/** @param {string | number | ''} filterValue */
export function bannerFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  const n = Number(filterValue)
  if (n === 0 || n === 1) return n
  return undefined
}

/** @param {number} status */
export function bannerStatusTagType(status) {
  return status === 1 ? 'success' : 'info'
}
