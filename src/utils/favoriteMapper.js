import { formatApiDateTime } from '@/utils/orderMapper'
import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/favorite').ApiFavoriteRow} ApiFavoriteRow
 */

/**
 * @typedef {{
 *   id: string
 *   favoriteId: string
 *   title: string
 *   price: number
 *   unit: string
 *   coverImage: string
 *   views: number
 *   favorites: number
 *   createdAt: string
 *   seed: string
 * }} FavoriteServiceCard
 */

/**
 * @param {ApiFavoriteRow} row
 * @returns {FavoriteServiceCard}
 */
export function mapApiFavoriteToCard(row) {
  const serviceId = String(row.serviceId)
  return {
    id: serviceId,
    favoriteId: row.id != null ? String(row.id) : serviceId,
    title: row.serviceName || '',
    price: Number(row.price) || 0,
    unit: row.unit || '次',
    coverImage: resolveMediaUrl(row.coverImage || ''),
    views: row.viewCount ?? 0,
    favorites: row.favoriteCount ?? 0,
    createdAt: formatApiDateTime(row.createdAt),
    seed: `svc-${serviceId}`,
  }
}

/**
 * @param {unknown} data
 * @returns {boolean}
 */
export function normalizeIsFavorited(data) {
  if (!data || typeof data !== 'object') return false
  const d = /** @type {{ isFavorited?: boolean, favorited?: boolean }} */ (data)
  if (typeof d.isFavorited === 'boolean') return d.isFavorited
  if (typeof d.favorited === 'boolean') return d.favorited
  return false
}
