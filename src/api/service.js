import { AUTH_ADMIN_TOKEN_KEY, AUTH_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   categoryId: number
 *   categoryName?: string
 *   name: string
 *   price: number
 *   unit: string
 *   description?: string
 *   coverImage?: string | null
 *   images?: string[]
 *   viewCount?: number
 *   favoriteCount?: number
 *   saleCount?: number
 *   status: number
 *   evaluations?: ApiServiceEvaluation[]
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiService
 */

/**
 * @typedef {{
 *   id: number
 *   userName: string
 *   rating: number
 *   content: string
 *   createdAt: string
 * }} ApiServiceEvaluation
 */

/**
 * @typedef {{ total: number, rows: ApiService[] }} ServicePageResult
 */

const adminAuth = { tokenKey: AUTH_ADMIN_TOKEN_KEY }
const userAuth = { tokenKey: AUTH_TOKEN_KEY }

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

/** @returns {Promise<ApiService[]>} */
export function fetchAllServices() {
  return request('/services', { auth: false })
}

/**
 * @param {{
 *   categoryId?: number
 *   name?: string
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<ServicePageResult>}
 */
export function fetchServicesPage(params) {
  const qs = toQuery(params)
  return request(`/services/page?${qs}`, { auth: false })
}

/**
 * @param {{
 *   categoryId?: number
 *   name?: string
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<ServicePageResult>}
 */
export function fetchAdminServicesPage(params) {
  const qs = toQuery(params)
  return request(`/admin/services/page?${qs}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiService>} */
export function fetchServiceById(id) {
  return request(`/services/${id}`, { auth: false })
}

/**
 * @param {{
 *   categoryId: number
 *   name: string
 *   price: number
 *   unit?: string
 *   description?: string
 *   coverImage?: string
 *   images?: string[]
 *   status?: number
 * }} body
 */
export function createService(body) {
  return request('/services', {
    method: 'POST',
    ...adminAuth,
    body,
  })
}

/**
 * @param {{
 *   id: number
 *   categoryId?: number
 *   name?: string
 *   price?: number
 *   unit?: string
 *   description?: string
 *   coverImage?: string
 *   images?: string[]
 *   status?: number
 * }} body
 */
export function updateService(body) {
  return request('/services', {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/** @param {number} id */
export function deleteServiceById(id) {
  return request(`/services/${id}`, {
    method: 'DELETE',
    ...adminAuth,
  })
}

/**
 * @param {number} id
 * @param {number} status 1 上架 0 下架
 */
export function patchServiceStatus(id, status) {
  return request(`/services/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body: { status },
  })
}

