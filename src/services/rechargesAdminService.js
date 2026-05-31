import { confirmAdminRecharge, fetchAdminRechargesPage } from '@/api/recharge'
import {
  mapApiRechargeToAdmin,
  rechargeFilterToApiPaymentMethod,
  rechargeFilterToApiStatus,
} from '@/utils/rechargeMapper'
import { rechargesVersion } from '@/data/rechargesVersion'

function bump() {
  rechargesVersion.value += 1
}

/**
 * @param {{
 *   rechargeNo?: string
 *   username?: string
 *   paymentMethod?: string
 *   status?: string | number | ''
 *   startTime?: string
 *   endTime?: string
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminRechargesPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.rechargeNo) params.rechargeNo = query.rechargeNo
  if (query.username) params.username = query.username
  const pm = rechargeFilterToApiPaymentMethod(query.paymentMethod ?? '')
  if (pm) params.paymentMethod = pm
  const apiStatus = rechargeFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus
  if (query.startTime) params.startTime = query.startTime
  if (query.endTime) params.endTime = query.endTime

  const data = await fetchAdminRechargesPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiRechargeToAdmin(r)),
  }
}

/** @param {string | number} id */
export async function confirmRechargeByAdmin(id) {
  await confirmAdminRecharge(Number(id))
  bump()
}
