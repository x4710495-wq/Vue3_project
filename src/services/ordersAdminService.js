import {
  assignAdminOrder,
  fetchAdminOrderById,
  fetchAdminOrdersPage,
} from '@/api/order'
import { formatApiDateTime, mapApiOrderToPlatform, orderFilterToApiStatus } from '@/utils/orderMapper'
import { ordersVersion } from '@/data/platformOrdersStore'

function bump() {
  ordersVersion.value += 1
}

/**
 * @param {{
 *   orderNo?: string
 *   contactName?: string
 *   contactPhone?: string
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminOrdersPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.orderNo) params.orderNo = query.orderNo
  if (query.contactName) params.contactName = query.contactName
  if (query.contactPhone) params.contactPhone = query.contactPhone
  const apiStatus = orderFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchAdminOrdersPage(params)
  bump()
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiOrderToPlatform(r, { forAdmin: true })),
  }
}

/** @param {string | number} id */
export async function loadAdminOrderDetail(id) {
  const data = await fetchAdminOrderById(Number(id))
  bump()
  return mapApiOrderToPlatform(data, { forAdmin: true })
}

/**
 * @param {string | number} orderId
 * @param {{ serverId: number | string, appointmentTime: string }} payload
 */
export async function assignOrderToServer(orderId, payload) {
  await assignAdminOrder(Number(orderId), {
    serverId: Number(payload.serverId),
    appointmentTime: formatApiDateTime(payload.appointmentTime),
  })
  bump()
}
