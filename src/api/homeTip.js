import { AUTH_ADMIN_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   title: string
 *   coverImage?: string
 *   summary?: string
 *   content?: string
 *   viewCount?: number
 *   status?: number
 *   publishedAt?: string
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiHomeTip
 */

/**
 * @typedef {{ total: number, rows: ApiHomeTip[] }} HomeTipPageResult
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

/**
 * @param {{ page: number, pageSize: number }} params
 * @returns {Promise<HomeTipPageResult>}
 */
export function fetchUserHomeTipsPage(params) {
  return request(`/home-tips?${toQuery(params)}`, { auth: false })
}

/** @param {number} id @returns {Promise<ApiHomeTip>} */
export function fetchUserHomeTipById(id) {
  return request(`/home-tips/${id}`, { auth: false })
}

/**
 * @param {{
 *   title?: string
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<HomeTipPageResult>}
 */
export function fetchAdminHomeTipsPage(params) {
  return request(`/admin/home-tips/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiHomeTip>} */
export function fetchAdminHomeTipById(id) {
  return request(`/admin/home-tips/${id}`, adminAuth)
}

/**
 * @param {{
 *   title: string
 *   coverImage?: string
 *   content: string
 *   status?: number
 *   publishedAt?: string
 * }} body
 */
export function createAdminHomeTip(body) {
  return request('/admin/home-tips', {
    method: 'POST',
    ...adminAuth,
    body,
  })
}

/**
 * @param {{
 *   id: number
 *   title?: string
 *   coverImage?: string
 *   content?: string
 *   status?: number
 *   publishedAt?: string
 * }} body
 */
export function updateAdminHomeTip(body) {
  return request('/admin/home-tips', {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/**
 * @param {number} id
 * @param {{ status: number }} body
 */
export function patchAdminHomeTipStatus(id, body) {
  return request(`/admin/home-tips/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body,
  })
}

/** @param {number} id */
export function deleteAdminHomeTip(id) {
  return request(`/admin/home-tips/${id}`, {
    method: 'DELETE',
    ...adminAuth,
  })
}
