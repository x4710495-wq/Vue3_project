import {
  cancelUserOrder,
  createUserOrder,
  fetchUserOrderById,
  fetchUserOrdersPage,
} from '@/api/order'
import { fetchServiceById } from '@/api/service'
import { formatApiDateTime, mapApiOrderToPlatform, orderFilterToApiStatus } from '@/utils/orderMapper'
import { attachServiceCoversToOrders } from '@/utils/serviceCoverCache'
import { resolveMediaUrl } from '@/utils/media'
import { ordersVersion } from '@/data/platformOrdersStore'
import { ensureUserSession } from '@/services/authUser'
import { getCurrentUserId } from '@/composables/useAuth'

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
export async function loadUserOrdersPage(query) {
  await ensureUserSession()
  const userId = getCurrentUserId()
  if (userId == null) {
    throw new Error('请先登录后再查看订单')
  }

  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  const apiStatus = orderFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchUserOrdersPage(params)
  const rows = data.rows.map((r) => mapApiOrderToPlatform(r))
  const rowsWithCovers = await attachServiceCoversToOrders(rows)
  bump()
  return {
    total: data.total,
    rows: rowsWithCovers,
  }
}

/** @param {string | number} id */
export async function loadUserOrderDetail(id) {
  const data = await fetchUserOrderById(Number(id))
  let order = mapApiOrderToPlatform(data)
  if (data.serviceId != null) {
    try {
      const svc = await fetchServiceById(Number(data.serviceId))
      const cover = resolveMediaUrl(svc.coverImage || svc.images?.[0] || '')
      if (cover) order = { ...order, coverImage: cover }
    } catch {
      /* 封面可选 */
    }
  }
  if (!order.coverImage) {
    const [withCover] = await attachServiceCoversToOrders([order])
    order = withCover
  }
  bump()
  return order
}

/**
 * @param {{
 *   serviceId: number | string
 *   quantity: number
 *   appointmentTime: Date | string
 *   contactName: string
 *   contactPhone: string
 *   serviceAddress: string
 *   remark?: string
 * }} payload
 */
export async function submitUserOrder(payload) {
  const appt =
    payload.appointmentTime instanceof Date
      ? formatApiDateTime(payload.appointmentTime)
      : formatApiDateTime(payload.appointmentTime)

  const result = await createUserOrder({
    serviceId: Number(payload.serviceId),
    quantity: Number(payload.quantity) || 1,
    appointmentTime: appt,
    contactName: payload.contactName.trim(),
    contactPhone: payload.contactPhone.trim(),
    serviceAddress: payload.serviceAddress.trim(),
    remark: payload.remark?.trim() || undefined,
  })
  bump()
  return result
}

/**
 * @param {string | number} id
 * @param {string} [cancelReason]
 */
export async function cancelUserOrderById(id, cancelReason) {
  await cancelUserOrder(Number(id), cancelReason ? { cancelReason } : {})
  bump()
}
