import { fetchServerOrdersPage, updateServerOrderStatus } from '@/api/order'
import { mapApiOrderToPlatform, orderFilterToApiStatus } from '@/utils/orderMapper'
import { ordersVersion } from '@/data/platformOrdersStore'

function bump() {
  ordersVersion.value += 1
}

/**
 * @param {{
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadStaffOrdersPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  const apiStatus = orderFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchServerOrdersPage(params)
  bump()
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiOrderToPlatform(r)),
  }
}

/** @param {string | number} orderId */
export async function completeStaffOrder(orderId) {
  await updateServerOrderStatus(Number(orderId), 2)
  bump()
}
