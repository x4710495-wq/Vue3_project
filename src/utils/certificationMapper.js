import { formatApiDateTime } from '@/utils/orderMapper'
import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/certification').ApiCertification} ApiCertification
 */

/** @typedef {'pending' | 'approved' | 'rejected'} CertUiStatus */

/**
 * @param {number | undefined} apiStatus
 * @returns {CertUiStatus}
 */
export function certApiStatusToUi(apiStatus) {
  if (apiStatus === 1) return 'approved'
  if (apiStatus === 2) return 'rejected'
  return 'pending'
}

/**
 * @param {CertUiStatus | string | number | ''} filterValue
 */
export function certFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  if (filterValue === 'approved' || filterValue === 1) return 1
  if (filterValue === 'rejected' || filterValue === 2) return 2
  if (filterValue === 'pending' || filterValue === 0) return 0
  const n = Number(filterValue)
  if (n === 0 || n === 1 || n === 2) return n
  return undefined
}

/**
 * @param {string} url
 */
export function uploadResultToCertImagePath(url) {
  const s = String(url || '').trim()
  if (!s) return ''
  if (s.startsWith('/uploads/')) return s
  if (s.startsWith('uploads/')) return `/${s}`
  try {
    const u = new URL(s)
    if (u.pathname) {
      const p = u.pathname.startsWith('/') ? u.pathname : `/${u.pathname}`
      if (p.includes('/uploads/')) return p.slice(p.indexOf('/uploads/'))
      return p
    }
  } catch {
    /* 非 URL */
  }
  if (s.startsWith('/')) return s
  return s
}

/**
 * @param {ApiCertification | null | undefined} row
 */
export function mapApiCertificationToStaffProfile(row) {
  if (!row) {
    return {
      certStatus: 'pending',
      certRemark: '',
      realName: '',
      phone: '',
      contactAddress: '',
      idCardFront: '',
      qualificationCert: '',
      certificationId: null,
      applyAt: '',
      auditAt: '',
    }
  }
  return {
    certificationId: row.id,
    certStatus: certApiStatusToUi(row.status),
    certRemark: row.auditRemark || '',
    realName: row.realName || '',
    phone: row.phone || '',
    contactAddress: row.address || '',
    idCardFront: row.idCardFront || '',
    idCardFrontUrl: resolveMediaUrl(row.idCardFront),
    qualificationCert: row.qualificationCert || '',
    qualificationCertUrl: resolveMediaUrl(row.qualificationCert || ''),
    applyAt: formatApiDateTime(row.applyAt),
    auditAt: formatApiDateTime(row.auditAt),
  }
}

/**
 * @param {ApiCertification} row
 */
export function mapApiCertificationToAdminRow(row) {
  const certStatus = certApiStatusToUi(row.status)
  return {
    id: String(row.id),
    certificationId: String(row.id),
    adminId: String(row.id),
    serverId: row.serverId != null ? String(row.serverId) : '',
    providerId: row.serverId != null ? String(row.serverId) : '',
    providerName: row.username || row.realName || '',
    username: row.username || '',
    realName: row.realName || '',
    phone: row.phone || '',
    contactAddress: row.address || '',
    certStatus,
    certStatusText: row.statusText || '',
    certRemark: row.auditRemark || '',
    idCardFront: resolveMediaUrl(row.idCardFront),
    qualificationCert: resolveMediaUrl(row.qualificationCert || ''),
    submittedAt: formatApiDateTime(row.applyAt),
    applyAt: formatApiDateTime(row.applyAt),
    auditAt: formatApiDateTime(row.auditAt),
  }
}
