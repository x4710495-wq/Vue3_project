import { AUTH_ADMIN_TOKEN_KEY, AUTH_SERVER_TOKEN_KEY } from '@/config/api'
import { request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   serverId?: number
 *   username?: string
 *   realName: string
 *   phone: string
 *   address: string
 *   idCardFront: string
 *   qualificationCert?: string | null
 *   status: number
 *   statusText?: string
 *   auditRemark?: string | null
 *   applyAt?: string
 *   auditAt?: string | null
 *   auditBy?: number | null
 *   auditByName?: string | null
 * }} ApiCertification
 */

/**
 * @typedef {{ total: number, rows: ApiCertification[] }} CertificationPageResult
 */

/**
 * @typedef {{ certificationId: number }} CreateCertificationResult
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
 *   realName: string
 *   phone: string
 *   address: string
 *   idCardFront: string
 *   qualificationCert?: string
 * }} body
 * @returns {Promise<CreateCertificationResult>}
 */
export function createServerCertification(body) {
  return request('/server/certifications', {
    method: 'POST',
    ...serverAuth,
    body: {
      realName: body.realName.trim(),
      phone: body.phone.trim(),
      address: body.address.trim(),
      idCardFront: body.idCardFront,
      qualificationCert: body.qualificationCert || undefined,
    },
  })
}

/** @returns {Promise<ApiCertification | null>} */
export function fetchServerCertificationStatus() {
  return request('/server/certifications/status', serverAuth)
}

/**
 * @param {{
 *   realName?: string
 *   phone?: string
 *   status?: number
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<CertificationPageResult>}
 */
export function fetchAdminCertificationsPage(params) {
  return request(`/admin/certifications/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id @returns {Promise<ApiCertification>} */
export function fetchAdminCertificationById(id) {
  return request(`/admin/certifications/${id}`, adminAuth)
}

/**
 * @param {number} id
 * @param {{ status: number, auditRemark?: string }} body
 */
export function auditAdminCertification(id, body) {
  return request(`/admin/certifications/${id}/audit`, {
    method: 'PUT',
    ...adminAuth,
    body,
  })
}

/**
 * @param {number} id
 * @param {{ status: number, auditRemark?: string }} body
 */
export function patchAdminCertificationStatus(id, body) {
  return request(`/admin/certifications/${id}/status`, {
    method: 'PATCH',
    ...adminAuth,
    body,
  })
}
