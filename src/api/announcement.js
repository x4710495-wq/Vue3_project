import { AUTH_ADMIN_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   title: string
 *   content: string
 *   status?: number
 *   publishedAt?: string
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiAnnouncement
 */

/**
 * @typedef {{ total: number, rows: ApiAnnouncement[] }} AnnouncementPageResult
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
 * @param {{ limit?: number }} [params]
 * @returns {Promise<ApiAnnouncement[]>}
 */
export function fetchAnnouncements(params = {}) {
  const qs = params.limit != null ? toQuery({ limit: params.limit }) : ''
  const suffix = qs ? `?${qs}` : ''
  return request(`/announcements${suffix}`, { auth: false })
}

/** @param {number} id @returns {Promise<ApiAnnouncement>} */
export function fetchAnnouncementById(id) {
  return request(`/announcements/${id}`, { auth: false })
}

/**
 * @param {{
 *   title?: string
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<AnnouncementPageResult>}
 */
export function fetchAdminAnnouncementsPage(params) {
  return request(`/admin/announcements/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiAnnouncement>} */
export function fetchAdminAnnouncementById(id) {
  return request(`/admin/announcements/${id}`, adminAuth)
}

/**
 * @param {{
 *   title: string
 *   content: string
 *   status?: number
 *   publishedAt?: string
 * }} body
 */
export function createAdminAnnouncement(body) {
  return request('/admin/announcements', {
    method: 'POST',
    ...adminAuth,
    body,
  })
}

/**
 * @param {{
 *   id: number
 *   title?: string
 *   content?: string
 *   status?: number
 *   publishedAt?: string
 * }} body
 */
export function updateAdminAnnouncement(body) {
  return request('/admin/announcements', {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/**
 * @param {number} id
 * @param {number} status
 */
export function patchAdminAnnouncementStatus(id, status) {
  return request(`/admin/announcements/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body: { status },
  })
}

/** @param {number} id */
export function deleteAdminAnnouncement(id) {
  return request(`/admin/announcements/${id}`, {
    method: 'DELETE',
    ...adminAuth,
  })
}
