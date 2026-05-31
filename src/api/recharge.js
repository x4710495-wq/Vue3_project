import { AUTH_ADMIN_TOKEN_KEY, AUTH_TOKEN_KEY } from '@/config/api'
import { buildRequestUrl, request } from '@/api/http'

/**
 * @typedef {{
 *   id: number
 *   rechargeNo: string
 *   userId?: number
 *   username?: string
 *   amount: number
 *   paymentMethod: string
 *   status: number
 *   statusText?: string
 *   paidAt?: string | null
 *   createdAt?: string
 *   updatedAt?: string
 * }} ApiRechargeRecord
 */

/**
 * @typedef {{ total: number, rows: ApiRechargeRecord[] }} RechargePageResult
 */

/**
 * @typedef {{
 *   rechargeNo: string
 *   payParams?: Record<string, string>
 * }} CreateRechargeResult
 */

const userAuth = { tokenKey: AUTH_TOKEN_KEY }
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
 * @returns {Promise<RechargePageResult>}
 */
export function fetchUserRechargesPage(params) {
  return request(`/user/recharges/page?${toQuery(params)}`, userAuth)
}

/**
 * @param {{ amount: number, paymentMethod: string }} body
 * @returns {Promise<CreateRechargeResult>}
 */
export function createUserRecharge(body) {
  return request('/user/recharges', {
    method: 'POST',
    ...userAuth,
    body: {
      amount: Number(body.amount),
      paymentMethod: body.paymentMethod,
    },
  })
}

/**
 * 模拟支付成功回调（演示环境：用户确认已支付后触发，与文档 8.5 一致）
 * @param {string} rechargeNo
 * @param {'wechat' | 'alipay' | string} paymentMethod
 */
export async function notifyRechargePaymentCallback(rechargeNo, paymentMethod) {
  const no = String(rechargeNo || '').trim()
  if (!no) throw new Error('充值订单号无效')

  const channel = String(paymentMethod || 'wechat').toLowerCase().includes('ali')
    ? 'alipay'
    : 'wechat'
  const url = buildRequestUrl(`/payment/callback/${channel}`)

  let res
  if (channel === 'wechat') {
    const xml = `<xml><return_code><![CDATA[SUCCESS]]></return_code><out_trade_no><![CDATA[${no}]]></out_trade_no></xml>`
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/xml' },
      body: xml,
    })
  } else {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ out_trade_no: no }),
    })
  }

  const text = (await res.text()).trim()
  if (!res.ok) {
    throw new Error(text || `支付回调失败 HTTP ${res.status}`)
  }
  if (!/success/i.test(text)) {
    throw new Error(text || '支付确认失败')
  }
}

/**
 * @param {{
 *   rechargeNo?: string
 *   username?: string
 *   paymentMethod?: string
 *   status?: number
 *   startTime?: string
 *   endTime?: string
 *   page: number
 *   pageSize: number
 * }} params
 * @returns {Promise<RechargePageResult>}
 */
export function fetchAdminRechargesPage(params) {
  return request(`/admin/recharges/page?${toQuery(params)}`, adminAuth)
}

/** @param {number} id */
export function confirmAdminRecharge(id) {
  return request(`/admin/recharges/${id}/confirm`, {
    method: 'PUT',
    ...adminAuth,
  })
}
