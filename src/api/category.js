import { AUTH_ADMIN_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   name: string
 *   icon?: string | null
 *   sortOrder?: number
 *   status: number
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiCategory
 */

/**
 * @typedef {{ total: number, rows: ApiCategory[] }} CategoryPageResult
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

/** @returns {Promise<ApiCategory[]>} */
export function fetchAllCategories() {
  return request('/categories', { auth: false })
}

/**
 * @param {{
 *   name?: string
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<CategoryPageResult>}
 */
export function fetchCategoriesPage(params) {
  return request(`/categories/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiCategory>} */
export function fetchCategoryById(id) {
  return request(`/categories/${id}`, adminAuth)
}

/**
 * @param {{
 *   name: string
 *   icon?: string
 *   sortOrder?: number
 *   status?: number
 * }} body
 */
export function createCategory(body) {
  return request('/categories', {
    method: 'POST',
    ...adminAuth,
    body,
  })
}

/**
 * @param {{
 *   id: number
 *   name?: string
 *   icon?: string
 *   sortOrder?: number
 *   status?: number
 * }} body
 */
export function updateCategory(body) {
  return request('/categories', {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/** @param {number} id */
export function deleteCategoryById(id) {
  return request(`/categories/${id}`, {
    method: 'DELETE',
    ...adminAuth,
  })
}

/**
 * @param {number} id
 * @param {number} status 1 显示 0 隐藏
 */
export function patchCategoryStatus(id, status) {
  return request(`/categories/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body: { status },
  })
}
