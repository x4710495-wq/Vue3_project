const CERT_EXTRA_KEY = 'hk_server_cert_extra'

/**
 * @typedef {{
 *   certStatus?: 'pending' | 'approved' | 'rejected'
 *   certRemark?: string
 *   idCardBack?: string
 *   qualificationCert?: string
 * }} ServerCertExtra
 */

/** @returns {Record<string, ServerCertExtra>} */
function readAll() {
  try {
    const raw = localStorage.getItem(CERT_EXTRA_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

/** @param {Record<string, ServerCertExtra>} map */
function writeAll(map) {
  localStorage.setItem(CERT_EXTRA_KEY, JSON.stringify(map))
}

/** @param {string} serverId */
export function getServerCertExtra(serverId) {
  return readAll()[String(serverId)] || {}
}

/**
 * @param {string} serverId
 * @param {ServerCertExtra} patch
 */
export function patchServerCertExtra(serverId, patch) {
  const map = readAll()
  const id = String(serverId)
  map[id] = { ...map[id], ...patch }
  writeAll(map)
}

/**
 * @param {string} serverId
 * @param {'pending' | 'approved' | 'rejected'} certStatus
 * @param {string} [certRemark]
 */
export function setServerCertReview(serverId, certStatus, certRemark = '') {
  patchServerCertExtra(serverId, { certStatus, certRemark })
}
