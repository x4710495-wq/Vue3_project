import { formatApiDateTime } from '@/utils/orderMapper'
import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/withdraw').ApiWithdrawRecord} ApiWithdrawRecord
 */

/**
 * @typedef {{
 *   id: string
 *   adminId: string
 *   withdrawNo: string
 *   amount: number
 *   status: number
 *   statusText: string
 *   auditRemark: string
 *   paymentEvidence: string
 *   applyAt: string
 *   auditAt: string
 *   remark: string
 * }} StaffWithdrawRow
 */

/**
 * @typedef {StaffWithdrawRow & {
 *   serverId?: number
 *   providerId: string
 *   providerName: string
 *   realName: string
 *   phone: string
 *   auditByName: string
 * }} AdminWithdrawRow
 */

/**
 * @param {number} apiStatus
 */
export function withdrawApiStatusToUi(apiStatus) {
  if (apiStatus === 0) return 'pending'
  if (apiStatus === 1) return 'approved'
  if (apiStatus === 2) return 'paid'
  if (apiStatus === 3) return 'rejected'
  return 'pending'
}

/**
 * @param {ApiWithdrawRecord} row
 * @returns {StaffWithdrawRow}
 */
export function mapApiWithdrawToStaff(row) {
  const id = String(row.id)
  return {
    id,
    adminId: id,
    withdrawNo: row.withdrawNo || '',
    amount: Number(row.amount) || 0,
    status: row.status,
    statusText: row.statusText || '',
    auditRemark: row.auditRemark || '',
    paymentEvidence: resolveMediaUrl(row.paymentEvidence || ''),
    applyAt: formatApiDateTime(row.applyAt),
    auditAt: formatApiDateTime(row.auditAt),
    remark: row.auditRemark || '',
  }
}

/**
 * @param {ApiWithdrawRecord} row
 * @returns {AdminWithdrawRow}
 */
export function mapApiWithdrawToAdmin(row) {
  const base = mapApiWithdrawToStaff(row)
  return {
    ...base,
    serverId: row.serverId,
    providerId: row.serverId != null ? String(row.serverId) : '',
    providerName: row.realName || '',
    realName: row.realName || '',
    phone: row.phone || '',
    auditByName: row.auditByName || '',
  }
}

export const withdrawStatusOptions = [
  { label: '待审核', value: '0' },
  { label: '待打款', value: '1' },
  { label: '已打款', value: '2' },
  { label: '已拒绝', value: '3' },
]

/** @param {number | string | { status?: number, statusText?: string }} rowOrStatus */
export function withdrawStatusLabel(rowOrStatus) {
  if (rowOrStatus && typeof rowOrStatus === 'object' && rowOrStatus.statusText) {
    return rowOrStatus.statusText
  }
  const s = typeof rowOrStatus === 'object' ? rowOrStatus.status : rowOrStatus
  const m = {
    0: '待审核',
    1: '审核通过待打款',
    2: '已打款',
    3: '已拒绝',
    pending: '待审核',
    approved: '待打款',
    paid: '已打款',
    rejected: '已拒绝',
  }
  return m[s] ?? String(s)
}

/** @param {number | string} status */
export function withdrawStatusTagType(status) {
  const s = typeof status === 'object' ? status.status : status
  if (s === 2 || s === 'paid') return 'success'
  if (s === 3 || s === 'rejected') return 'danger'
  if (s === 1 || s === 'approved') return 'primary'
  return 'warning'
}

/** @param {string | number | ''} filterValue */
export function withdrawFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  const n = Number(filterValue)
  if (!Number.isNaN(n) && n >= 0 && n <= 3) return n
  if (filterValue === 'pending') return 0
  if (filterValue === 'approved') return 1
  if (filterValue === 'paid') return 2
  if (filterValue === 'rejected') return 3
  return undefined
}
