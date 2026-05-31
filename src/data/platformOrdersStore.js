import { shallowRef } from 'vue'
import { getAuthUser } from '@/composables/useAuth'
import { canAssignProvider } from '@/data/serviceProvidersStore'

const STORAGE_KEY = 'hk_platform_orders'
const LEGACY_USER_KEY = 'hk_orders_user'

export const ordersVersion = shallowRef(0)

/** @typedef {'pending_assign' | 'pending_service' | 'completed'} OrderStatus */

/**
 * @typedef {{
 *   adminId: string
 *   id: string
 *   orderNo: string
 *   userName: string
 *   serviceId: string
 *   serviceName: string
 *   seed: string
 *   status: OrderStatus
 *   appointmentTime: string
 *   serviceStartTime: string
 *   serviceEndTime: string
 *   quantity: number
 *   totalAmount: number
 *   createdAt: string
 *   address: string
 *   contactName: string
 *   contactPhone: string
 *   remark: string
 *   providerId: string
 *   providerName: string
 * }} PlatformOrder
 */

function pad(n) {
  return String(n).padStart(2, '0')
}

export function formatDateTime(d) {
  if (!d) return ''
  const x = d instanceof Date ? d : new Date(d)
  if (Number.isNaN(x.getTime())) return ''
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())} ${pad(x.getHours())}:${pad(x.getMinutes())}:${pad(x.getSeconds())}`
}

export function genOrderNo() {
  const d = new Date()
  return `ORD${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

function bump() {
  ordersVersion.value += 1
}

export function genOrderAdminId() {
  return `19005${Date.now()}${Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, '0')}`
}

/** @returns {PlatformOrder[]} */
function seedOrders() {
  return [
    {
      adminId: '190050000000000007',
      id: 'mock-1',
      orderNo: 'ORD20251231111916',
      userName: '小码',
      serviceId: 'ac',
      serviceName: '空调维修',
      seed: 'svc-ac',
      status: 'completed',
      appointmentTime: '2025-12-31 00:00:00',
      serviceStartTime: '2025-12-31 11:00:00',
      serviceEndTime: '2025-12-31 12:30:00',
      quantity: 1,
      totalAmount: 180,
      createdAt: '2025-12-31 11:19:16',
      address: '北京市朝阳区某某小区 1 号楼 2 单元 301',
      contactName: '游老板',
      contactPhone: '13688888888',
      remark: '',
      providerId: 'sp-001',
      providerName: '张丹枫',
    },
    {
      adminId: '190050000000000006',
      id: 'mock-2',
      orderNo: 'ORD20251230101522',
      userName: '小码',
      serviceId: 'daily',
      serviceName: '日常保洁服务',
      seed: 'svc-daily',
      status: 'pending_assign',
      appointmentTime: '2025-12-30 14:00:00',
      serviceStartTime: '',
      serviceEndTime: '',
      quantity: 1,
      totalAmount: 150,
      createdAt: '2025-12-30 10:15:22',
      address: '上海市浦东新区某某路 88 号',
      contactName: '李四',
      contactPhone: '13900139002',
      remark: '请自带工具',
      providerId: '',
      providerName: '',
    },
    {
      adminId: '190050000000000005',
      id: 'mock-3',
      orderNo: 'ORD20251229184205',
      userName: '陈先生',
      serviceId: 'wm',
      serviceName: '洗衣机维修',
      seed: 'svc-wm',
      status: 'pending_service',
      appointmentTime: '2026-01-02 09:30:00',
      serviceStartTime: '2026-01-02 09:30:00',
      serviceEndTime: '',
      quantity: 1,
      totalAmount: 150,
      createdAt: '2025-12-29 18:42:05',
      address: '广州市天河区某某花园 5 栋',
      contactName: '王五',
      contactPhone: '13700137003',
      remark: '',
      providerId: 'sp-001',
      providerName: '张师傅',
    },
    {
      adminId: '190050000000000004',
      id: 'mock-4',
      orderNo: 'ORD20251228120633',
      userName: '赵女士',
      serviceId: 'glass',
      serviceName: '玻璃清洁',
      seed: 'svc-glass',
      status: 'pending_service',
      appointmentTime: '2025-12-28 10:00:00',
      serviceStartTime: '2025-12-28 10:00:00',
      serviceEndTime: '',
      quantity: 2,
      totalAmount: 240,
      createdAt: '2025-12-28 12:06:33',
      address: '深圳市南山区科技园某大厦',
      contactName: '赵六',
      contactPhone: '13600136004',
      remark: '高层注意安全',
      providerId: 'sp-002',
      providerName: '张于梅',
    },
    {
      adminId: '190050000000000003',
      id: 'mock-5',
      orderNo: 'ORD20251227140950',
      userName: '钱七',
      serviceId: 'kitchen-deep',
      serviceName: '厨房深度清洁',
      seed: 'svc-kitchen',
      status: 'completed',
      appointmentTime: '2026-01-05 13:00:00',
      serviceStartTime: '2026-01-05 13:00:00',
      serviceEndTime: '2026-01-05 17:30:00',
      quantity: 1,
      totalAmount: 220,
      createdAt: '2025-12-27 14:09:50',
      address: '杭州市西湖区某某路 102 号',
      contactName: '钱七',
      contactPhone: '13500135005',
      remark: '',
      providerId: 'sp-003',
      providerName: '王技师',
    },
    {
      adminId: '190050000000000002',
      id: 'mock-6',
      orderNo: 'ORD20251226165511',
      userName: '孙八',
      serviceId: 'whole',
      serviceName: '全屋深度清洁',
      seed: 'svc-whole',
      status: 'completed',
      appointmentTime: '2026-01-08 08:00:00',
      serviceStartTime: '2026-01-08 08:00:00',
      serviceEndTime: '2026-01-08 18:00:00',
      quantity: 1,
      totalAmount: 399,
      createdAt: '2025-12-26 16:55:11',
      address: '成都市武侯区某某小区',
      contactName: '孙八',
      contactPhone: '13400134006',
      remark: '搬家前大扫除',
      providerId: 'sp-001',
      providerName: '张师傅',
    },
    {
      adminId: '190050000000000001',
      id: 'mock-7',
      orderNo: 'ORD20251225190344',
      userName: '周九',
      serviceId: 'ac',
      serviceName: '空调维修',
      seed: 'svc-ac',
      status: 'completed',
      appointmentTime: '2025-12-25 11:00:00',
      serviceStartTime: '2025-12-25 11:00:00',
      serviceEndTime: '2025-12-25 12:30:00',
      quantity: 1,
      totalAmount: 180,
      createdAt: '2025-12-25 19:03:44',
      address: '武汉市洪山区某某广场',
      contactName: '周九',
      contactPhone: '13300133007',
      remark: '',
      providerId: 'sp-004',
      providerName: '赵师傅',
    },
  ]
}

/** @param {unknown} raw */
function normalizeOrder(raw) {
  const o = /** @type {Record<string, unknown>} */ (raw)
  return /** @type {PlatformOrder} */ ({
    adminId: String(o.adminId || genOrderAdminId()),
    id: String(o.id || `o-${Date.now()}`),
    orderNo: String(o.orderNo || genOrderNo()),
    userName: String(o.userName || '用户'),
    serviceId: String(o.serviceId || ''),
    serviceName: String(o.serviceName || ''),
    seed: String(o.seed || 'svc-default'),
    status: o.status === 'pending_service' || o.status === 'completed' ? o.status : 'pending_assign',
    appointmentTime: String(o.appointmentTime || ''),
    serviceStartTime: String(o.serviceStartTime || ''),
    serviceEndTime: String(o.serviceEndTime || ''),
    quantity: Number(o.quantity) || 1,
    totalAmount: Number(o.totalAmount) || 0,
    createdAt: String(o.createdAt || formatDateTime(new Date())),
    address: String(o.address || ''),
    contactName: String(o.contactName || ''),
    contactPhone: String(o.contactPhone || ''),
    remark: String(o.remark || ''),
    providerId: String(o.providerId || ''),
    providerName: String(o.providerName || ''),
  })
}

function migrateLegacyUserOrders(existing) {
  try {
    const raw = localStorage.getItem(LEGACY_USER_KEY)
    if (!raw) return existing
    const legacy = JSON.parse(raw)
    if (!Array.isArray(legacy) || !legacy.length) return existing
    const ids = new Set(existing.map((o) => o.id))
    const merged = [...existing]
    legacy.forEach((item) => {
      const id = String(item.id)
      if (ids.has(id)) return
      const user = getAuthUser()
      merged.unshift(
        normalizeOrder({
          ...item,
          adminId: genOrderAdminId(),
          userName: user?.username || '用户',
          serviceStartTime: '',
          serviceEndTime: '',
          providerId: '',
          providerName: '',
        }),
      )
    })
    localStorage.removeItem(LEGACY_USER_KEY)
    return merged
  } catch {
    return existing
  }
}

function readOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      let list = seedOrders()
      list = migrateLegacyUserOrders(list)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
      return list
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.length) {
      let list = seedOrders()
      list = migrateLegacyUserOrders(list)
      writeOrders(list)
      return list
    }
    return parsed.map(normalizeOrder)
  } catch {
    return seedOrders()
  }
}

/** @param {PlatformOrder[]} list */
function writeOrders(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  bump()
}

/** @returns {PlatformOrder[]} */
export function getPlatformOrders() {
  return readOrders()
}

/** 用户端订单列表 */
export function getAllOrdersMerged() {
  return getPlatformOrders()
}

/** @param {string} id */
export function getOrderById(id) {
  if (!id) return null
  return getPlatformOrders().find((o) => o.id === id) ?? null
}

/**
 * @param {Partial<PlatformOrder> & Pick<PlatformOrder, 'serviceId' | 'serviceName' | 'seed' | 'appointmentTime' | 'quantity' | 'totalAmount' | 'address' | 'contactName' | 'contactPhone'>} payload
 */
export function appendUserOrder(payload) {
  const list = readOrders()
  const auth = getAuthUser()
  const rec = normalizeOrder({
    adminId: genOrderAdminId(),
    id: `u-${Date.now()}`,
    orderNo: payload.orderNo ?? genOrderNo(),
    userName: payload.userName ?? auth?.username ?? '用户',
    serviceId: payload.serviceId,
    serviceName: payload.serviceName,
    seed: payload.seed,
    status: payload.status ?? 'pending_assign',
    appointmentTime: payload.appointmentTime,
    serviceStartTime: '',
    serviceEndTime: '',
    quantity: payload.quantity,
    totalAmount: payload.totalAmount,
    createdAt: payload.createdAt ?? formatDateTime(new Date()),
    address: payload.address,
    contactName: payload.contactName,
    contactPhone: payload.contactPhone,
    remark: payload.remark ?? '',
    providerId: '',
    providerName: '',
  })
  list.unshift(rec)
  writeOrders(list)
  return rec
}

/**
 * @param {string} orderId
 * @param {{ providerId: string; providerName: string }} provider
 */
/** @param {string} providerId */
export function getOrdersByProviderId(providerId) {
  if (!providerId) return []
  return getPlatformOrders().filter((o) => o.providerId === providerId)
}

/**
 * 服务者将待服务订单标记为已完成
 * @param {string} orderId
 * @param {string} providerId
 */
export function completeProviderOrder(orderId, providerId) {
  const list = readOrders()
  const idx = list.findIndex((o) => o.id === orderId)
  if (idx < 0) return { ok: false, message: '订单不存在' }
  const order = list[idx]
  if (order.providerId !== providerId) {
    return { ok: false, message: '无权操作该订单' }
  }
  if (order.status !== 'pending_service') {
    return { ok: false, message: '仅待服务状态的订单可标记为已完成' }
  }
  const now = formatDateTime(new Date())
  list[idx] = {
    ...order,
    status: 'completed',
    serviceStartTime: order.serviceStartTime || order.appointmentTime || now,
    serviceEndTime: now,
  }
  writeOrders(list)
  return { ok: true, data: list[idx] }
}

export const staffOrderStatusOptions = [
  { value: '1', label: '待服务' },
  { value: '2', label: '已完成' },
]

export function assignOrderProvider(orderId, provider) {
  const list = readOrders()
  const idx = list.findIndex((o) => o.id === orderId)
  if (idx < 0) return { ok: false, message: '订单不存在' }
  if (list[idx].status !== 'pending_assign') {
    return { ok: false, message: '仅待分配订单可指派服务者' }
  }
  if (!canAssignProvider(provider.providerId)) {
    return { ok: false, message: '该服务者未通过实名认证或已停用，无法指派' }
  }
  list[idx] = {
    ...list[idx],
    providerId: provider.providerId,
    providerName: provider.providerName,
    status: 'pending_service',
    serviceStartTime: list[idx].appointmentTime || formatDateTime(new Date()),
    serviceEndTime: '',
  }
  writeOrders(list)
  return { ok: true, data: list[idx] }
}

export const orderStatusOptions = [
  { value: '0', label: '待支付' },
  { value: '1', label: '待服务' },
  { value: '2', label: '已完成' },
  { value: '3', label: '已取消' },
]

/** 管理端分配等场景 */
export const adminOrderStatusOptions = [
  { value: 'pending_assign', label: '待分配' },
  { value: '1', label: '待服务' },
  { value: '2', label: '已完成' },
  { value: '3', label: '已取消' },
]

/**
 * @param {string | { status?: string, statusText?: string }} statusOrOrder
 */
export function statusLabel(statusOrOrder) {
  if (statusOrOrder && typeof statusOrOrder === 'object' && statusOrOrder.statusText) {
    return statusOrOrder.statusText
  }
  const status = typeof statusOrOrder === 'object' ? statusOrOrder.status : statusOrOrder
  const m = {
    pending_payment: '待支付',
    pending_assign: '待分配',
    pending_service: '待服务',
    completed: '已完成',
    cancelled: '已取消',
    '0': '待支付',
    '1': '待服务',
    '2': '已完成',
    '3': '已取消',
  }
  return m[status] ?? status
}

export function statusTagType(status) {
  if (status === 'completed' || status === '2') return 'success'
  if (status === 'cancelled' || status === '3') return 'info'
  if (status === 'pending_payment' || status === '0') return 'warning'
  if (status === 'pending_service' || status === '1') return 'primary'
  if (status === 'pending_assign') return 'warning'
  return 'warning'
}
