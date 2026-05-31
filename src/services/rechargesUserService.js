import {
  createUserRecharge,
  fetchUserRechargesPage,
  notifyRechargePaymentCallback,
} from '@/api/recharge'
import {
  mapApiRechargeToUser,
  paymentMethodToApi,
  rechargeFilterToApiStatus,
} from '@/utils/rechargeMapper'
import { rechargesVersion } from '@/data/rechargesVersion'

function bump() {
  rechargesVersion.value += 1
}

/**
 * @param {{
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadUserRechargesPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  const apiStatus = rechargeFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchUserRechargesPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiRechargeToUser(r)),
  }
}

/**
 * @param {{ amount: number, paymentMethod: 'alipay' | 'wechat' }} payload
 */
export async function submitUserRecharge(payload) {
  const result = await createUserRecharge({
    amount: payload.amount,
    paymentMethod: paymentMethodToApi(payload.paymentMethod),
  })
  bump()
  return result
}

/**
 * 用户确认已完成支付：触发支付回调，订单入账
 * @param {string} rechargeNo
 * @param {'wechat' | 'alipay'} paymentMethod
 */
export async function confirmUserRechargePaid(rechargeNo, paymentMethod) {
  await notifyRechargePaymentCallback(rechargeNo, paymentMethodToApi(paymentMethod))
  bump()
}
