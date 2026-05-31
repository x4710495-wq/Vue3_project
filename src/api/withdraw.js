import { AUTH_ADMIN_TOKEN_KEY, AUTH_SERVER_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   withdrawNo: string
 *   serverId?: number
 *   realName?: string
 *   phone?: string
 *   amount: number
 *   status: number
 *   statusText?: string
 *   auditRemark?: string | null
 *   paymentEvidence?: string | null
 *   applyAt?: string
 *   auditAt?: string | null
 *   auditBy?: number
 *   auditByName?: string | null
 * }} ApiWithdrawRecord
 */

/**
 * @typedef {{ total: number, rows: ApiWithdrawRecord[] }} WithdrawPageResult
 */

/**
 * @typedef {{ withdrawNo: string }} CreateWithdrawResult
 */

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
 * @param {{
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<WithdrawPageResult>}
 */
export function fetchServerWithdrawsPage(params) {
  return request(`/server/withdraws/page?${toQuery(params)}`, serverAuth)
}

/**
 * @param {{ amount: number, remark?: string }} body
 * @returns {Promise<CreateWithdrawResult>}
 */
export function createServerWithdraw(body) {
  return request('/server/withdraws', {
    method: 'POST',
    ...serverAuth,
    body: {
      amount: Number(body.amount),
      remark: body.remark?.trim() || undefined,
    },
  })
}

/** @param {number} id @returns {Promise<ApiWithdrawRecord>} */
export function fetchServerWithdrawById(id) {
  return request(`/server/withdraws/${id}`, serverAuth)
}

/**
 * @param {{
 *   withdrawNo?: string
 *   realName?: string
 *   phone?: string
 *   status?: number
 *   startTime?: string
 *   endTime?: string
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<WithdrawPageResult>}
 */
export function fetchAdminWithdrawsPage(params) {
  return request(`/admin/withdraws/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiWithdrawRecord>} */
export function fetchAdminWithdrawById(id) {
  return request(`/admin/withdraws/${id}`, adminAuth)
}

/**
 * @param {number} id
 * @param {{ status: number, auditRemark?: string }} body
 */
export function auditAdminWithdraw(id, body) {
  return request(`/admin/withdraws/${id}/audit`, {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/**
 * @param {number} id
 * @param {{ paymentEvidence?: string }} [body]
 */
export function payAdminWithdraw(id, body = {}) {
  return request(`/admin/withdraws/${id}/pay`, {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}
