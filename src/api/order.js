import { AUTH_ADMIN_TOKEN_KEY, AUTH_SERVER_TOKEN_KEY, AUTH_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   orderNo: string
 *   serviceId?: number
 *   serviceName: string
 *   servicePrice?: number
 *   quantity: number
 *   totalAmount: number
 *   contactName?: string
 *   contactPhone?: string
 *   serviceAddress?: string
 *   appointmentTime: string
 *   serviceStartTime?: string
 *   serviceEndTime?: string
 *   remark?: string
 *   status: number
 *   statusText?: string
 *   cancelReason?: string
 *   userName?: string
 *   serverInfo?: { realName?: string; phone?: string }
 *   assignments?: { id: number; serverId: number; serverName?: string; status?: number }[]
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiOrder
 */

/**
 * @typedef {{ total: number, rows: ApiOrder[] }} OrderPageResult
 */

const userAuth = { tokenKey: AUTH_TOKEN_KEY }
const adminAuth = { tokenKey: AUTH_ADMIN_TOKEN_KEY }
const serverAuth = { tokenKey: AUTH_SERVER_TOKEN_KEY }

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
 * @param {{
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<OrderPageResult>}
 */
export function fetchUserOrdersPage(params) {
  return request(`/user/orders/page?${toQuery(params)}`, userAuth)
}

/**
 * @param {{
 *   serviceId: number
 *   quantity: number
 *   appointmentTime: string
 *   contactName: string
 *   contactPhone: string
 *   serviceAddress: string
 *   remark?: string
 * }} body
 * @returns {Promise<{ orderId: number, orderNo: string }>}
 */
export function createUserOrder(body) {
  return request('/user/orders', {
    method: 'POST',
    ...userAuth,
    body,
  })
}

/** @param {number} id @returns {Promise<ApiOrder>} */
export function fetchUserOrderById(id) {
  return request(`/user/orders/${id}`, userAuth)
}

/**
 * @param {number} id
 * @param {{ cancelReason?: string }} [body]
 */
export function cancelUserOrder(id, body = {}) {
  return request(`/user/orders/${id}/cancel`, {
    method: 'PUT',
    ...userAuth,
    body,
  })
}

/**
 * @param {{
 *   orderNo?: string
 *   contactName?: string
 *   contactPhone?: string
 *   status?: number
 *   startTime?: string
 *   endTime?: string
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<OrderPageResult>}
 */
export function fetchAdminOrdersPage(params) {
  return request(`/admin/orders/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiOrder>} */
export function fetchAdminOrderById(id) {
  return request(`/admin/orders/${id}`, adminAuth)
}

/**
 * @param {number} orderId
 * @param {{ serverId: number, appointmentTime: string }} body
 */
export function assignAdminOrder(orderId, body) {
  return request(`/admin/orders/${orderId}/assign`, {
    method: 'POST',
    ...adminAuth,
    body,
  })
}

/**
 * @param {{
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<OrderPageResult>}
 */
export function fetchServerOrdersPage(params) {
  return request(`/server/orders/page?${toQuery(params)}`, serverAuth)
}

/**
 * @param {number} id
 * @param {number} status 1 待服务 2 已完成
 */
export function updateServerOrderStatus(id, status) {
  return request(`/server/orders/${id}/status`, {
    method: 'PUT',
    ...serverAuth,
    body: { status },
  })
}
