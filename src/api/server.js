import { AUTH_SERVER_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   username: string
 *   realName: string
 *   phone: string
 *   address: string
 *   email: string | null
 *   serviceCount: number
 *   rating: number
 *   idCardFront: string | null
 *   balance: number
 *   status: number
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiServer
 */

/**
 * @typedef {{
 *   token: string
 *   serverId: number
 *   username: string
 *   realName: string
 *   balance: number
 *   email: string | null
 *   serviceCount: number
 *   rating: number
 *   avatar?: string | null
 * }} ServerLoginResult
 */

/**
 * @typedef {{ total: number, rows: ApiServer[] }} ServerPageResult
 */

const serverAuth = { tokenKey: AUTH_SERVER_TOKEN_KEY }

/**
 * @param {{ username: string, password: string }} payload
 * @returns {Promise<ServerLoginResult>}
 */
export function loginServer(payload) {
  return request('/servers/login', {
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
 *   phone: string
 *   address: string
 *   email?: string
 *   idCardFront?: string
 *   serviceCount?: number
 *   rating?: number
 * }} payload
 */
export function registerServer(payload) {
  return request('/servers', {
    method: 'POST',
    auth: false,
    body: payload,
  })
}

/** @param {number} id */
export function fetchServerById(id) {
  return request(`/servers/${id}`, serverAuth)
}

export function fetchAllServers() {
  return request('/servers', serverAuth)
}

/**
 * @param {{
 *   realName?: string
 *   phone?: string
 *   status?: number
 *   email?: string
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<ServerPageResult>}
 */
export function fetchServersPage(params) {
  return request('/servers/page', { ...serverAuth, params })
}

/**
 * @param {{
 *   id: number
 *   realName?: string
 *   phone?: string
 *   address?: string
 *   email?: string
 *   idCardFront?: string
 *   serviceCount?: number
 *   rating?: number
 *   password?: string
 *   status?: number
 * }} payload
 */
export function updateServer(payload) {
  return request('/servers', {
    method: 'PUT',
    ...serverAuth,
    body: payload,
  })
}

/** @param {number} id */
export function deleteServerById(id) {
  return request(`/servers/${id}`, { method: 'DELETE', ...serverAuth })
}

/**
 * @param {number} id
 * @param {0 | 1} status
 */
export function patchServerStatus(id, status) {
  return request(`/servers/${id}/status`, {
    method: 'PATCH',
    ...serverAuth,
    body: { status },
  })
}
