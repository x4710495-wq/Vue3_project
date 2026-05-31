import { AUTH_ADMIN_TOKEN_KEY, AUTH_SERVER_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   orderId?: number
 *   orderNo: string
 *   userId?: number
 *   userName?: string
 *   serviceName: string
 *   servicePrice?: number
 *   quantity?: number
 *   totalAmount?: number
 *   contactName?: string
 *   contactPhone?: string
 *   serviceAddress?: string
 *   serverId?: number | null
 *   serverName?: string | null
 *   serverPhone?: string
 *   appointmentTime?: string
 *   serviceStartTime?: string | null
 *   serviceEndTime?: string | null
 *   status: number
 *   statusText?: string
 *   assignedBy?: number
 *   assignedByName?: string | null
 *   assignedAt?: string | null
 * }} ApiAssignment
 */

/**
 * @typedef {{ total: number, rows: ApiAssignment[] }} AssignmentPageResult
 */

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
 *   orderNo?: string
 *   userName?: string
 *   serverName?: string
 *   serviceName?: string
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<AssignmentPageResult>}
 */
export function fetchAdminAssignmentsPage(params) {
  return request(`/admin/assignments/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiAssignment>} */
export function fetchAdminAssignmentById(id) {
  return request(`/admin/assignments/${id}`, adminAuth)
}

/**
 * @param {number} assignmentId
 * @param {{ serverId: number, appointmentTime?: string }} body
 */
export function assignAdminAssignment(assignmentId, body) {
  return request(`/admin/assignments/${assignmentId}/assign`, {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/** @param {number} assignmentId */
export function cancelAdminAssignment(assignmentId) {
  return request(`/admin/assignments/${assignmentId}/cancel`, {
    method: 'PUT',
    ...adminAuth,
  })
}

/**
 * @param {{
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<AssignmentPageResult>}
 */
export function fetchServerAssignmentsPage(params) {
  return request(`/server/assignments/page?${toQuery(params)}`, serverAuth)
}

/**
 * @param {number} assignmentId
 * @param {{ serviceStartTime?: string, serviceEndTime?: string }} body
 */
export function updateServerAssignmentTimes(assignmentId, body) {
  return request(`/server/assignments/${assignmentId}/times`, {
    method: 'PUT',
    ...serverAuth,
    body,
  })
}

/**
 * @param {number} assignmentId
 * @param {{ serviceEndTime?: string }} [body]
 */
export function completeServerAssignment(assignmentId, body = {}) {
  return request(`/server/assignments/${assignmentId}/complete`, {
    method: 'PUT',
    ...serverAuth,
    body,
  })
}
