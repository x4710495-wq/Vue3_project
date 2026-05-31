/**
 * @typedef {import('@/api/order').ApiOrder} ApiOrder
 * @typedef {import('@/data/platformOrdersStore').PlatformOrder} PlatformOrder
 */

/** @param {string | undefined} t */
export function formatApiDateTime(t) {
  if (!t) return ''
  const s = String(t).trim()
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s)) return s.slice(0, 19)
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** 提交给后端的 LocalDateTime 字符串（ISO：yyyy-MM-ddTHH:mm:ss） */
export function formatDateTimeForApi(t) {
  if (!t) return undefined
  const s = String(t).trim()
  if (!s) return undefined
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return s.slice(0, 19)
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s)) return s.slice(0, 19).replace(' ', 'T')
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/**
 * @param {ApiOrder} row
 * @param {{ forAdmin?: boolean }} [opts]
 * @returns {PlatformOrder & { statusText?: string, apiStatus: number, servicePrice?: number }}
 */
export function mapApiOrderToPlatform(row, opts = {}) {
  const id = String(row.id)
  const server = row.serverInfo
  const assignment = row.assignments?.[0]
  const providerId =
    assignment?.serverId != null ? String(assignment.serverId) : ''
  const providerName = assignment?.serverName || server?.realName || ''

  let status = 'pending_service'
  if (row.status === 0) status = 'pending_payment'
  else if (row.status === 2) status = 'completed'
  else if (row.status === 3) status = 'cancelled'
  else if (row.status === 1) {
    status = providerName || providerId ? 'pending_service' : 'pending_assign'
  }

  return {
    adminId: id,
    id,
    orderNo: row.orderNo || '',
    userName: row.userName || row.contactName || '',
    userId: row.userId != null ? Number(row.userId) : undefined,
    serviceId: row.serviceId != null ? String(row.serviceId) : '',
    serviceName: row.serviceName || '',
    coverImage: row.coverImage || '',
    seed: row.serviceId != null ? `svc-${row.serviceId}` : 'svc-order',
    status,
    statusText: row.statusText || '',
    apiStatus: row.status,
    servicePrice: row.servicePrice,
    appointmentTime: formatApiDateTime(row.appointmentTime),
    serviceStartTime: formatApiDateTime(row.serviceStartTime),
    serviceEndTime: formatApiDateTime(row.serviceEndTime),
    quantity: row.quantity ?? 1,
    totalAmount: Number(row.totalAmount) || 0,
    createdAt: formatApiDateTime(row.createdAt),
    address: row.serviceAddress || '',
    contactName: row.contactName || '',
    contactPhone: row.contactPhone || '',
    remark: row.remark || '',
    providerId,
    providerName,
    serverPhone: server?.phone || '',
    cancelReason: row.cancelReason || '',
  }
}

/** @param {PlatformOrder['status'] | ''} uiStatus */
export function uiStatusToApi(uiStatus) {
  if (uiStatus === 'pending_payment') return 0
  if (uiStatus === 'pending_assign' || uiStatus === 'pending_service') return 1
  if (uiStatus === 'completed') return 2
  if (uiStatus === 'cancelled') return 3
  return undefined
}

/** @param {string | number | ''} filterValue */
export function orderFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  const n = Number(filterValue)
  if (!Number.isNaN(n) && n >= 0 && n <= 3) return n
  const mapped = uiStatusToApi(/** @type {PlatformOrder['status']} */ (filterValue))
  return mapped
}
