import { AUTH_ADMIN_TOKEN_KEY, AUTH_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id?: number
 *   serviceId: number
 *   serviceName: string
 *   price: number
 *   unit: string
 *   coverImage?: string
 *   viewCount?: number
 *   favoriteCount?: number
 *   createdAt?: string
 * }} ApiFavoriteRow
 */

/**
 * @typedef {{
 *   serviceId: number
 *   serviceName: string
 *   favoriteCount: number
 *   categoryName?: string
 * }} ApiFavoriteStatistic
 */

/**
 * @typedef {{ total: number, rows: ApiFavoriteRow[] }} FavoritePageResult
 * @typedef {{ total: number, rows: ApiFavoriteStatistic[] }} FavoriteStatisticsResult
 */

const userAuth = { tokenKey: AUTH_TOKEN_KEY }
const adminAuth = { tokenKey: AUTH_ADMIN_TOKEN_KEY }

/**
 * @param {Record<string, string | number | undefined>} params
 */
function toQuery(params) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') q.set(k, String(v))
  })
  return q.toString()
}

/**
 * @param {number} serviceId
 * @returns {Promise<{ isFavorited: boolean }>}
 */
export function toggleUserFavorite(serviceId) {
  return request('/user/favorites', {
    method: 'POST',
    ...userAuth,
    body: { serviceId: Number(serviceId) },
  })
}

/**
 * @param {{ page: number, pageSize: number }} params
 * @returns {Promise<FavoritePageResult>}
 */
export function fetchUserFavoritesPage(params) {
  return request(`/user/favorites/page?${toQuery(params)}`, userAuth)
}

/**
 * @param {number} serviceId
 * @returns {Promise<{ isFavorited: boolean }>}
 */
export function checkUserFavorite(serviceId) {
  return request(`/user/favorites/check?serviceId=${Number(serviceId)}`, userAuth)
}

/**
 * @param {{
 *   serviceName?: string
 *   orderBy?: string
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<FavoriteStatisticsResult>}
 */
export function fetchAdminFavoriteStatistics(params) {
  return request(`/admin/favorites/statistics?${toQuery(params)}`, adminAuth)
}

/**
 * @param {{ userId?: number, serviceId?: number }} body
 * @returns {Promise<{ deletedCount?: number }>}
 */
export function batchDeleteAdminFavorites(body) {
  return request('/admin/favorites/batch-delete', {
    method: 'DELETE',
    ...adminAuth,
    body,
  })
}
