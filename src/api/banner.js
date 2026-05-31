import { AUTH_ADMIN_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   imageUrl: string
 *   sortOrder?: number
 *   status?: number
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiBanner
 */

/**
 * @typedef {{ total: number, rows: ApiBanner[] }} BannerPageResult
 */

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

/** @returns {Promise<ApiBanner[]>} */
export function fetchUserBanners() {
  return request('/banners', { auth: false })
}

/**
 * @param {{
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<BannerPageResult>}
 */
export function fetchAdminBannersPage(params) {
  return request(`/admin/banners/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiBanner>} */
export function fetchAdminBannerById(id) {
  return request(`/admin/banners/${id}`, adminAuth)
}

/**
 * @param {{ imageUrl: string, sortOrder?: number, status?: number }} body
 */
export function createAdminBanner(body) {
  return request('/admin/banners', {
    method: 'POST',
    ...adminAuth,
    body,
  })
}

/**
 * @param {{ id: number, imageUrl?: string, sortOrder?: number, status?: number }} body
 */
export function updateAdminBanner(body) {
  return request('/admin/banners', {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/**
 * @param {number} id
 * @param {{ status: number }} body
 */
export function patchAdminBannerStatus(id, body) {
  return request(`/admin/banners/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body,
  })
}

/** @param {number} id */
export function deleteAdminBanner(id) {
  return request(`/admin/banners/${id}`, {
    method: 'DELETE',
    ...adminAuth,
  })
}
