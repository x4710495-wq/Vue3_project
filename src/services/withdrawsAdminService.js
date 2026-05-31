import { auditAdminWithdraw, fetchAdminWithdrawsPage, payAdminWithdraw } from '@/api/withdraw'
import { mapApiWithdrawToAdmin, withdrawFilterToApiStatus } from '@/utils/withdrawMapper'
import { withdrawsVersion } from '@/data/withdrawsVersion'

function bump() {
  withdrawsVersion.value += 1
}

/**
 * @param {{
 *   withdrawNo?: string
 *   realName?: string
 *   phone?: string
 *   status?: string | number | ''
 *   startTime?: string
 *   endTime?: string
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminWithdrawsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.withdrawNo) params.withdrawNo = query.withdrawNo
  if (query.realName) params.realName = query.realName
  if (query.phone) params.phone = query.phone
  const apiStatus = withdrawFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus
  if (query.startTime) params.startTime = query.startTime
  if (query.endTime) params.endTime = query.endTime

  const data = await fetchAdminWithdrawsPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiWithdrawToAdmin(r)),
  }
}

/**
 * @param {string | number} id
 * @param {{ approved: boolean, auditRemark?: string }} decision
 */
export async function auditWithdrawByAdmin(id, decision) {
  await auditAdminWithdraw(Number(id), {
    status: decision.approved ? 1 : 3,
    auditRemark: decision.auditRemark?.trim() || undefined,
  })
  bump()
}

/**
 * @param {string | number} id
 * @param {{ paymentEvidence?: string }} [payload]
 */
export async function confirmWithdrawPayment(id, payload = {}) {
  await payAdminWithdraw(Number(id), {
    paymentEvidence: payload.paymentEvidence || undefined,
  })
  bump()
}
