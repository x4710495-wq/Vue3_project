import { AUTH_ADMIN_TOKEN_KEY, AUTH_SERVER_TOKEN_KEY, AUTH_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   orderId?: number
 *   serviceId?: number
 *   serviceName?: string
 *   userId?: number
 *   userName?: string
 *   serverId?: number
 *   serverName?: string
 *   rating: number
 *   content?: string
 *   images?: string[] | string
 *   imageUrl?: string
 *   imageUrls?: string[] | string
 *   orderNo?: string
 *   status?: number
 *   createdAt?: string
 * }} ApiEvaluation
 */

/**
 * @typedef {{ total: number, rows: ApiEvaluation[] }} EvaluationPageResult
 */

/**
 * @typedef {{ evaluationId: number }} CreateEvaluationResult
 */

const userAuth = { tokenKey: AUTH_TOKEN_KEY }
const serverAuth = { tokenKey: AUTH_SERVER_TOKEN_KEY }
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
 * @param {{ orderId: number, rating: number, content?: string, images?: string[] }} body
 * @returns {Promise<CreateEvaluationResult>}
 */
export function createUserEvaluation(body) {
  return request('/user/evaluations', {
    method: 'POST',
    ...userAuth,
    body: {
      orderId: Number(body.orderId),
      rating: Number(body.rating),
      content: body.content?.trim() || undefined,
      images: body.images?.length ? body.images : undefined,
    },
  })
}

/**
 * @param {number} serviceId
 * @param {{ page: number, pageSize: number }} params
 * @returns {Promise<EvaluationPageResult>}
 */
export function fetchServiceEvaluationsPage(serviceId, params) {
  return request(`/services/${serviceId}/evaluations?${toQuery(params)}`, { auth: false })
}

/**
 * @param {{ page: number, pageSize: number }} params
 * @returns {Promise<EvaluationPageResult>}
 */
export function fetchServerEvaluationsPage(params) {
  return request(`/server/evaluations/page?${toQuery(params)}`, serverAuth)
}

/**
 * @param {{
 *   serviceName?: string
 *   userName?: string
 *   serverName?: string
 *   status?: number
 *   startTime?: string
 *   endTime?: string
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<EvaluationPageResult>}
 */
export function fetchAdminEvaluationsPage(params) {
  return request(`/admin/evaluations/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiEvaluation>} */
export function fetchAdminEvaluationById(id) {
  return request(`/admin/evaluations/${id}`, adminAuth)
}

/**
 * @param {number} id
 * @param {{ status: number }} body
 */
export function patchAdminEvaluationStatus(id, body) {
  return request(`/admin/evaluations/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body,
  })
}

/** @param {number} id */
export function deleteAdminEvaluation(id) {
  return request(`/admin/evaluations/${id}`, {
    method: 'DELETE',
    ...adminAuth,
  })
}
