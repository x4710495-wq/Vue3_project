import { createServerWithdraw, fetchServerWithdrawsPage } from '@/api/withdraw'
import { mapApiWithdrawToStaff, withdrawFilterToApiStatus } from '@/utils/withdrawMapper'
import { withdrawsVersion } from '@/data/withdrawsVersion'

function bump() {
  withdrawsVersion.value += 1
}

/**
 * @param {{
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadStaffWithdrawsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  const apiStatus = withdrawFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchServerWithdrawsPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiWithdrawToStaff(r)),
  }
}

/**
 * @param {{ amount: number, remark?: string }} payload
 */
export async function submitStaffWithdraw(payload) {
  const result = await createServerWithdraw(payload)
  bump()
  return result
}
