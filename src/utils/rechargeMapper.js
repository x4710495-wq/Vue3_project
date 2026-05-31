import { formatApiDateTime } from '@/utils/orderMapper'

/**
 * @typedef {import('@/api/recharge').ApiRechargeRecord} ApiRechargeRecord
 */

/** @param {string | undefined} method */
export function paymentMethodToCode(method) {
  const s = (method || '').toLowerCase()
  if (s.includes('alipay') || s.includes('支付宝')) return 'alipay'
  if (s.includes('wechat') || s.includes('微信')) return 'wechat'
  return 'wechat'
}

/** @param {'alipay' | 'wechat' | string} code */
export function paymentMethodToApi(code) {
  return code === 'alipay' ? 'alipay' : 'wechat'
}

/** @param {string | undefined} method */
export function paymentMethodLabel(method) {
  const code = paymentMethodToCode(method)
  return code === 'alipay' ? '支付宝' : '微信支付'
}

/** @param {'alipay' | 'wechat' | string} method */
export function rechargeMethodLabel(method) {
  if (method === 'alipay') return '支付宝'
  if (method === 'wechat') return '微信支付'
  return paymentMethodLabel(method)
}

/**
 * @param {ApiRechargeRecord} row
 */
export function mapApiRechargeToUser(row) {
  const createdAt = formatApiDateTime(row.createdAt)
  const paidAt = formatApiDateTime(row.paidAt)
  return {
    id: String(row.id),
    rechargeNo: row.rechargeNo || '',
    amount: Number(row.amount) || 0,
    paymentMethod: row.paymentMethod || '',
    method: paymentMethodToCode(row.paymentMethod),
    status: row.status,
    statusText: row.statusText || '',
    paidAt,
    createdAt,
    at: paidAt || createdAt,
    success: row.status === 1,
  }
}

/**
 * @param {ApiRechargeRecord} row
 */
export function mapApiRechargeToAdmin(row) {
  return {
    id: String(row.id),
    adminId: String(row.id),
    rechargeNo: row.rechargeNo || '',
    userId: row.userId,
    userName: row.username || '',
    amount: Number(row.amount) || 0,
    paymentMethod: row.paymentMethod || '',
    method: paymentMethodToCode(row.paymentMethod),
    status: row.status,
    apiStatus: row.status,
    statusText: row.statusText || '',
    paidAt: formatApiDateTime(row.paidAt),
    createdAt: formatApiDateTime(row.createdAt),
    updatedAt: formatApiDateTime(row.updatedAt),
  }
}

export const rechargeMethodOptions = [
  { label: '微信支付', value: 'wechat' },
  { label: '支付宝', value: 'alipay' },
]

export const rechargeStatusOptions = [
  { label: '待支付', value: '0' },
  { label: '支付成功', value: '1' },
  { label: '支付失败', value: '2' },
  { label: '已关闭', value: '3' },
]

/** @param {number | string | { status?: number, statusText?: string }} rowOrStatus */
export function rechargeStatusLabel(rowOrStatus) {
  if (rowOrStatus && typeof rowOrStatus === 'object' && rowOrStatus.statusText) {
    return rowOrStatus.statusText
  }
  const s = typeof rowOrStatus === 'object' ? rowOrStatus.status : rowOrStatus
  const m = {
    0: '待支付',
    1: '支付成功',
    2: '支付失败',
    3: '已关闭',
    pending: '待支付',
    success: '支付成功',
    failed: '支付失败',
  }
  return m[s] ?? String(s)
}

/** @param {number | string} status */
export function rechargeStatusTagType(status) {
  const s = typeof status === 'object' ? status.status : status
  if (s === 1 || s === 'success') return 'success'
  if (s === 2 || s === 'failed') return 'danger'
  if (s === 3) return 'info'
  return 'warning'
}

/** @param {string | number | ''} filterValue */
export function rechargeFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  const n = Number(filterValue)
  if (!Number.isNaN(n) && n >= 0 && n <= 3) return n
  if (filterValue === 'success') return 1
  if (filterValue === 'failed') return 2
  return undefined
}

/** @param {'wechat' | 'alipay' | ''} code */
export function rechargeFilterToApiPaymentMethod(code) {
  if (!code) return undefined
  return paymentMethodLabel(code)
}
