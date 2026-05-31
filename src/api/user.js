import { AUTH_ADMIN_TOKEN_KEY, AUTH_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

const userAuth = { tokenKey: AUTH_TOKEN_KEY }
const adminAuth = { tokenKey: AUTH_ADMIN_TOKEN_KEY }

/**
 * @typedef {{
 *   id: number
 *   username: string
 *   balance: number
 *   status: number
 *   email: string | null
 *   avatar: string | null
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiUser
 */

/**
 * @typedef {{
 *   token: string
 *   userId: number
 *   username: string
 *   balance: number
 *   email: string | null
 *   avatar: string | null
 * }} LoginResult
 */

/**
 * @param {{ username: string, password: string }} payload
 * @returns {Promise<LoginResult>}
 */
export function loginUser(payload) {
  return request('/users/login', {
    method: 'POST',
    auth: false,
    body: {
      username: payload.username.trim(),
      password: payload.password,
    },
  })
}

/**
 * @param {{ username: string, password: string, email?: string, avatar?: string }} payload
 */
export function registerUser(payload) {
  return request('/users', {
    method: 'POST',
    auth: false,
    body: {
      username: payload.username.trim(),
      password: payload.password,
      email: payload.email?.trim() || undefined,
      avatar: payload.avatar || undefined,
    },
  })
}

/** @param {number} id — 用户端读取资料（需用户 token） */
export function fetchUserById(id) {
  return request(`/users/${id}`, userAuth)
}

/** @param {number} id — 管理端读取用户 */
export function fetchUserByIdForAdmin(id) {
  return request(`/users/${id}`, adminAuth)
}

/**
 * @param {{
 *   id: number
 *   username?: string
 *   password?: string
 *   status?: number
 *   email?: string
 *   avatar?: string
 * }} payload
 */
export function updateUser(payload) {
  return request('/users', {
    method: 'PUT',
    ...adminAuth,
    body: payload,
  })
}

/**
 * @param {{
 *   username?: string
 *   status?: number
 *   email?: string
 *   page: number
 *   pageSize: number
 * }} params
 */
export function fetchUsersPage(params) {
  return request('/users/page', { ...adminAuth, params })
}

export function fetchAllUsers() {
  return request('/users', adminAuth)
}

/** @param {number} id */
export function deleteUserById(id) {
  return request(`/users/${id}`, { method: 'DELETE', ...adminAuth })
}

/**
 * 管理端新增用户（需管理员 token）
 * @param {{ username: string, password: string, email?: string, avatar?: string }} payload
 */
export function registerUserAsAdmin(payload) {
  return request('/users', {
    method: 'POST',
    ...adminAuth,
    body: {
      username: payload.username.trim(),
      password: payload.password,
      email: payload.email?.trim() || undefined,
      avatar: payload.avatar || undefined,
    },
  })
}
