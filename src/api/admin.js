import { AUTH_ADMIN_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   username: string
 *   realName: string
 *   avatar: string | null
 *   role: number
 *   status: number
 *   lastLoginAt?: string | null
 *   lastLoginIp?: string | null
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiAdmin
 */

/**
 * @typedef {{
 *   token: string
 *   adminId: number
 *   username: string
 *   realName: string
 *   avatar: string | null
 *   role: number
 * }} AdminLoginResult
 */

/**
 * @typedef {{ total: number, rows: ApiAdmin[] }} AdminPageResult
 */

const adminAuth = { tokenKey: AUTH_ADMIN_TOKEN_KEY }

/**
 * @param {{ username: string, password: string }} payload
 * @returns {Promise<AdminLoginResult>}
 */
export function loginAdmin(payload) {
  return request('/admins/login', {
    method: 'POST',
    auth: false,
    body: {
      username: payload.username.trim(),
      password: payload.password,
    },
  })
}

/**
 * @param {{
 *   username: string
 *   password: string
 *   realName: string
 *   avatar?: string
 *   role: number
 * }} payload
 */
export function registerAdmin(payload) {
  return request('/admins', {
    method: 'POST',
    ...adminAuth,
    body: payload,
  })
}

/** @param {number} id */
export function fetchAdminById(id) {
  return request(`/admins/${id}`, adminAuth)
}

export function fetchAllAdmins() {
  return request('/admins', adminAuth)
}

/**
 * @param {{
 *   username?: string
 *   realName?: string
 *   role?: number
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<AdminPageResult>}
 */
export function fetchAdminsPage(params) {
  return request('/admins/page', { ...adminAuth, params })
}

/**
 * @param {{
 *   id: number
 *   realName?: string
 *   avatar?: string
 *   role?: number
 *   password?: string
 *   status?: number
 * }} payload
 */
export function updateAdmin(payload) {
  return request('/admins', {
    method: 'PUT',
    ...adminAuth,
    body: payload,
  })
}

/**
 * @param {{ oldPassword: string, newPassword: string }} payload
 */
export function changeAdminPassword(payload) {
  return request('/admins/password', {
    method: 'PUT',
    ...adminAuth,
    body: payload,
  })
}

/** @param {number} id */
export function deleteAdminById(id) {
  return request(`/admins/${id}`, { method: 'DELETE', ...adminAuth })
}

/**
 * @param {number} id
 * @param {0 | 1} status
 */
export function patchAdminStatus(id, status) {
  return request(`/admins/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body: { status },
  })
}
