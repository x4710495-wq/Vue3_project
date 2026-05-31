import { shallowRef } from 'vue'
import { getPlatformOrders } from '@/data/platformOrdersStore'

const STORAGE_KEY = 'hk_service_providers'

export const providersVersion = shallowRef(0)

/** @typedef {'active' | 'inactive'} ProviderAccountStatus */
/** @typedef {'pending' | 'approved' | 'rejected'} ProviderCertStatus */

/**
 * @typedef {{
 *   adminId: string
 *   id: string
 *   username: string
 *   nickname: string
 *   phone: string
 *   email: string
 *   avatar: string
 *   balance: number
 *   serviceCount: number
 *   rating: number
 *   status: ProviderAccountStatus
 *   certStatus: ProviderCertStatus
 *   realName: string
 *   contactAddress: string
 *   idCardFront: string
 *   idCardBack: string
 *   qualificationCert: string
 *   certRemark: string
 * }} ServiceProviderRecord
 */

function certImageUrls(username) {
  const u = username || 'provider'
  return {
    idCardFront: `https://picsum.photos/seed/id-front-${u}/320/200`,
    idCardBack: `https://picsum.photos/seed/id-back-${u}/320/200`,
    qualificationCert: `https://picsum.photos/seed/qual-${u}/320/200`,
  }
}

function bump() {
  providersVersion.value += 1
}

export function genProviderAdminId() {
  return `19002${Date.now()}${Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, '0')}`
}

/** @returns {ServiceProviderRecord[]} */
function defaultProviders() {
  const zdfImg = certImageUrls('zdf')
  const zymImg = certImageUrls('zym')
  const zchImg = certImageUrls('zch')
  return [
    {
      adminId: '190020000000000003',
      id: 'sp-001',
      username: 'zdf',
      nickname: '张丹枫',
      phone: '13800138003',
      email: 'zhang@example.com',
      avatar: 'https://picsum.photos/seed/provider-zdf/80/80',
      balance: 490,
      serviceCount: 3,
      rating: 3,
      status: 'active',
      certStatus: 'approved',
      realName: '张丹枫',
      contactAddress: '北京市朝阳区望京街道阜通东大街 12 号',
      idCardFront: zdfImg.idCardFront,
      idCardBack: zdfImg.idCardBack,
      qualificationCert: zdfImg.qualificationCert,
      certRemark: '已通过实名认证',
    },
    {
      adminId: '190020000000000002',
      id: 'sp-002',
      username: 'zym',
      nickname: '张于梅',
      phone: '13800138004',
      email: 'zhangym@example.com',
      avatar: 'https://picsum.photos/seed/provider-zym/80/80',
      balance: 380,
      serviceCount: 2,
      rating: 3,
      status: 'active',
      certStatus: 'approved',
      realName: '张于梅',
      contactAddress: '北京市海淀区中关村大街 27 号',
      idCardFront: zymImg.idCardFront,
      idCardBack: zymImg.idCardBack,
      qualificationCert: zymImg.qualificationCert,
      certRemark: '已通过实名认证',
    },
    {
      adminId: '190020000000000001',
      id: 'sp-003',
      username: 'zch',
      nickname: '张翠花',
      phone: '13800138005',
      email: 'zhangch@example.com',
      avatar: 'https://picsum.photos/seed/provider-zch/80/80',
      balance: 120,
      serviceCount: 0,
      rating: 0,
      status: 'active',
      certStatus: 'pending',
      realName: '张翠花',
      contactAddress: '北京市丰台区花乡街道樊羊路 68 号',
      idCardFront: zchImg.idCardFront,
      idCardBack: zchImg.idCardBack,
      qualificationCert: zchImg.qualificationCert,
      certRemark: '',
    },
  ]
}

/** @param {unknown} raw */
function normalizeProvider(raw) {
  const o = /** @type {Record<string, unknown>} */ (raw)
  const id = String(o.id || `sp-${Date.now()}`)
  const nickname = String(o.nickname ?? o.name ?? '服务者')
  const username = String(o.username || id.replace(/^sp-/, '') || 'user')
  return {
    adminId: String(o.adminId || genProviderAdminId()),
    id,
    username,
    nickname,
    phone: String(o.phone || ''),
    email: String(o.email || ''),
    avatar: String(o.avatar || `https://picsum.photos/seed/${id}/80/80`),
    balance: Number(o.balance) || 0,
    serviceCount: Number(o.serviceCount) || 0,
    rating: Number(o.rating) || 0,
    status: o.status === 'inactive' ? 'inactive' : 'active',
    certStatus:
      o.certStatus === 'approved' || o.certStatus === 'rejected' ? o.certStatus : 'pending',
    realName: String(o.realName || nickname),
    contactAddress: String(o.contactAddress || ''),
    idCardFront: String(o.idCardFront || ''),
    idCardBack: String(o.idCardBack || ''),
    qualificationCert: String(o.qualificationCert || ''),
    certRemark: String(o.certRemark || ''),
  }
}

function countCompletedServices(providerId) {
  return getPlatformOrders().filter(
    (o) => o.providerId === providerId && o.status === 'completed',
  ).length
}

function enrichList(list) {
  return list.map((p) => ({
    ...p,
    serviceCount: countCompletedServices(p.id),
  }))
}

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return enrichList(defaultProviders())
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.length) return enrichList(defaultProviders())
    return enrichList(parsed.map(normalizeProvider))
  } catch {
    return enrichList(defaultProviders())
  }
}

/** @param {ServiceProviderRecord[]} list */
function writeAll(list) {
  const payload = list.map((p) => {
    const { serviceCount, ...rest } = p
    return rest
  })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  bump()
}

/** @returns {ServiceProviderRecord[]} */
export function getServiceProviders() {
  return readAll()
}

/** 已通过实名认证且启用的服务者（可指派订单） */
export function getAssignableServiceProviders() {
  return getServiceProviders().filter((p) => p.status === 'active' && p.certStatus === 'approved')
}

/**
 * 订单指派下拉用（兼容旧字段 name）
 * @returns {{ id: string; name: string; phone: string; status: 'active' }[]}
 */
export function getActiveServiceProviders() {
  return getAssignableServiceProviders().map((p) => ({
    id: p.id,
    name: p.nickname,
    phone: p.phone,
    status: 'active',
  }))
}

/** @param {string} id */
export function getProviderById(id) {
  return getServiceProviders().find((p) => p.id === id) ?? null
}

/** @param {string} username */
export function getProviderByUsername(username) {
  const u = (username || '').trim()
  return getServiceProviders().find((p) => p.username === u) ?? null
}

/**
 * 家政人员登录（演示密码 123456）
 * @param {string} username
 * @param {string} password
 */
export function findProviderStaffLogin(username, password) {
  const u = (username || '').trim()
  if (!u || password !== '123456') return null
  const p = getProviderByUsername(u)
  if (!p || p.status !== 'active') return null
  return p
}

export function canAssignProvider(providerId) {
  const p = getProviderById(providerId)
  return !!(p && p.status === 'active' && p.certStatus === 'approved')
}

export const providerStatusOptions = [
  { label: '启用', value: 'active' },
  { label: '停用', value: 'inactive' },
]

export const providerCertOptions = [
  { label: '待认证', value: 'pending' },
  { label: '已认证', value: 'approved' },
  { label: '未通过', value: 'rejected' },
]

export const providerCertFilterOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '未通过', value: 'rejected' },
]

export function providerStatusLabel(status) {
  return status === 'active' ? '启用' : '停用'
}

export function providerCertLabel(certStatus) {
  const m = { pending: '待认证', approved: '已认证', rejected: '未通过' }
  return m[certStatus] ?? certStatus
}

/** 认证列表页展示用 */
export function providerCertListLabel(certStatus) {
  const m = { pending: '待审核', approved: '已通过', rejected: '未通过' }
  return m[certStatus] ?? certStatus
}

export function providerCertTagType(certStatus) {
  if (certStatus === 'approved') return 'success'
  if (certStatus === 'rejected') return 'danger'
  return 'warning'
}

/** @returns {Array<ServiceProviderRecord & { providerId: string; providerName: string }>} */
export function getAdminProviderCertRows() {
  return getServiceProviders()
    .filter((p) => p.idCardFront)
    .map((p) => ({
      ...p,
      providerId: p.id,
      providerName: p.nickname,
    }))
}

/**
 * 审核服务者实名认证
 * @param {string} providerId
 * @param {'approve' | 'reject'} decision
 * @param {string} [remark]
 */
/**
 * 服务者提交 / 重新提交实名认证
 * @param {string} providerId
 * @param {{
 *   realName: string
 *   phone: string
 *   contactAddress: string
 *   idCardFront: string
 *   idCardBack: string
 *   qualificationCert: string
 * }} payload
 */
export function submitProviderCert(providerId, payload) {
  const p = getProviderById(providerId)
  if (!p) return { ok: false, message: '服务者不存在' }
  if (p.certStatus === 'approved') {
    return { ok: false, message: '已通过认证，无需重复提交' }
  }
  const hasMaterials = !!(p.idCardFront && p.idCardBack && p.qualificationCert)
  if (p.certStatus === 'pending' && hasMaterials) {
    return { ok: false, message: '认证审核中，请耐心等待平台审核' }
  }
  const realName = (payload.realName || '').trim()
  const phone = (payload.phone || '').trim()
  const contactAddress = (payload.contactAddress || '').trim()
  const idCardFront = payload.idCardFront || ''
  const idCardBack = payload.idCardBack || ''
  const qualificationCert = payload.qualificationCert || ''
  if (!realName) return { ok: false, message: '请填写真实姓名' }
  if (!phone) return { ok: false, message: '请填写联系电话' }
  if (!/^1\d{10}$/.test(phone)) return { ok: false, message: '请输入正确的手机号' }
  if (!contactAddress) return { ok: false, message: '请填写联系地址' }
  if (!idCardFront) return { ok: false, message: '请上传身份证正面' }
  if (!idCardBack) return { ok: false, message: '请上传身份证反面' }
  if (!qualificationCert) return { ok: false, message: '请上传资格证书' }
  return updateServiceProvider(providerId, {
    realName,
    phone,
    contactAddress,
    idCardFront,
    idCardBack,
    qualificationCert,
    certStatus: 'pending',
    certRemark: '已提交，等待平台审核',
  })
}

export function reviewProviderCert(providerId, decision, remark = '') {
  const p = getProviderById(providerId)
  if (!p) return { ok: false, message: '服务者不存在' }
  if (!p.idCardFront) {
    return { ok: false, message: '该服务者尚未提交认证材料' }
  }
  if (p.certStatus === 'approved' && decision === 'approve') {
    return { ok: false, message: '该服务者已通过认证' }
  }
  const certStatus = decision === 'approve' ? 'approved' : 'rejected'
  const certRemark =
    remark.trim() ||
    (decision === 'approve' ? '已通过实名认证' : '认证未通过，请核对材料后重新提交')
  return updateServiceProvider(providerId, { certStatus, certRemark })
}

/**
 * @param {Omit<ServiceProviderRecord, 'adminId' | 'serviceCount'> & { adminId?: string; serviceCount?: number }} payload
 */
export function addServiceProvider(payload) {
  const list = getServiceProviders()
  const username = payload.username.trim()
  if (list.some((p) => p.username === username)) {
    return { ok: false, message: '用户名已存在' }
  }
  const rec = normalizeProvider({
    ...payload,
    adminId: payload.adminId || genProviderAdminId(),
    id: payload.id || `sp-${username}`,
  })
  list.unshift(rec)
  writeAll(list)
  return { ok: true, data: rec }
}

/**
 * @param {string} id
 * @param {Partial<ServiceProviderRecord>} patch
 */
export function updateServiceProvider(id, patch) {
  const list = getServiceProviders()
  const idx = list.findIndex((p) => p.id === id)
  if (idx < 0) return { ok: false, message: '服务者不存在' }
  if (patch.username && list.some((p) => p.id !== id && p.username === patch.username)) {
    return { ok: false, message: '用户名已存在' }
  }
  list[idx] = normalizeProvider({
    ...list[idx],
    ...patch,
    id: list[idx].id,
    adminId: list[idx].adminId,
  })
  writeAll(list)
  return { ok: true, data: list[idx] }
}

/** @param {string[]} ids */
export function deleteServiceProviders(ids) {
  const set = new Set(ids)
  const list = getServiceProviders().filter((p) => !set.has(p.id))
  if (list.length === getServiceProviders().length) {
    return { ok: false, message: '未找到要删除的服务者' }
  }
  writeAll(list)
  return { ok: true }
}

/**
 * 注册新服务者（演示：注册入口可调用）
 * @param {{ username: string; nickname?: string; phone: string; email?: string; password?: string }} payload
 */
export function registerServiceProvider(payload) {
  return addServiceProvider({
    username: payload.username.trim(),
    nickname: payload.nickname?.trim() || payload.username.trim(),
    phone: payload.phone.trim(),
    email: payload.email?.trim() || '',
    avatar: '',
    balance: 0,
    rating: 0,
    status: 'active',
    certStatus: 'pending',
    realName: payload.realName?.trim() || payload.nickname?.trim() || payload.username.trim(),
    contactAddress: '',
    idCardFront: '',
    idCardBack: '',
    qualificationCert: '',
    certRemark: '',
  })
}
