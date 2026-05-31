import { shallowRef } from 'vue'

const STORAGE_KEY = 'hk_platform_users'

export const platformUsersVersion = shallowRef(0)

function bump() {
  platformUsersVersion.value += 1
}

/** @typedef {'active' | 'inactive'} PlatformUserStatus */

/**
 * @typedef {{
 *   adminId: string
 *   id: string
 *   username: string
 *   nickname: string
 *   phone: string
 *   email: string
 *   password: string
 *   avatar: string
 *   balance: number
 *   status: PlatformUserStatus
 * }} PlatformUserRecord
 */

function genUserAdminId() {
  return `19779${Date.now()}${Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')}`
}

/** @returns {PlatformUserRecord[]} */
function defaultUsers() {
  return [
    {
      adminId: '1977916371476303873',
      id: 'user-001',
      username: '小码',
      nickname: '小码',
      phone: '13688888888',
      email: '',
      password: '123456',
      avatar: 'https://picsum.photos/seed/platform-user-xiaoma/80/80',
      balance: 922,
      status: 'active',
    },
  ]
}

/** @param {unknown} raw */
function normalizeUser(raw) {
  const o = /** @type {Record<string, unknown>} */ (raw)
  const username = String(o.username || '').trim()
  return {
    adminId: String(o.adminId || genUserAdminId()),
    id: String(o.id || `user-${username || Date.now()}`),
    username,
    nickname: String(o.nickname ?? username ?? '用户'),
    phone: String(o.phone || ''),
    email: String(o.email || ''),
    password: String(o.password || '123456'),
    avatar: String(o.avatar || `https://picsum.photos/seed/user-${username}/80/80`),
    balance: Math.round((Number(o.balance) || 0) * 100) / 100,
    status: o.status === 'inactive' ? 'inactive' : 'active',
  }
}

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultUsers()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.length) return defaultUsers()
    return parsed.map(normalizeUser)
  } catch {
    return defaultUsers()
  }
}

/** @param {PlatformUserRecord[]} list */
function writeAll(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  bump()
}

function readSecrets() {
  return readAll()
}

/** @returns {Omit<PlatformUserRecord, 'password'>[]} */
export function getPlatformUsers() {
  return readAll().map(({ password, ...rest }) => rest)
}

/** @param {string} username */
export function getPlatformUserByUsername(username) {
  const u = (username || '').trim()
  return readSecrets().find((item) => item.username === u) ?? null
}

export const userStatusOptions = [
  { label: '启用', value: 'active' },
  { label: '停用', value: 'inactive' },
]

export function userStatusLabel(status) {
  return status === 'active' ? '启用' : '停用'
}

/** @param {string} username */
export function getUserBalance(username) {
  const user = getPlatformUserByUsername(username)
  return user ? user.balance : 0
}

/** @param {string} username @param {number} value */
export function setUserBalance(username, value) {
  const list = readSecrets()
  const idx = list.findIndex((u) => u.username === username)
  if (idx < 0) return 0
  const n = Math.max(0, Math.round(Number(value) * 100) / 100)
  list[idx] = { ...list[idx], balance: n }
  writeAll(list)
  return n
}

/** @param {string} username @param {number} delta */
export function addUserBalance(username, delta) {
  const cur = getUserBalance(username)
  return setUserBalance(username, cur + Number(delta))
}

/**
 * @param {string} username
 * @param {string} password
 */
export function validatePlatformUserLogin(username, password) {
  const u = (username || '').trim()
  if (!u || !password) return null
  const hit = readSecrets().find((item) => item.username === u && item.password === password)
  if (!hit) return null
  if (hit.status !== 'active') return null
  return hit
}

/**
 * @param {{ username: string; phone: string; password: string; nickname?: string; email?: string }} payload
 */
export function registerPlatformUser(payload) {
  return addPlatformUser({
    username: payload.username.trim(),
    nickname: payload.nickname?.trim() || payload.username.trim(),
    phone: payload.phone.trim(),
    email: payload.email?.trim() || '',
    password: payload.password,
    avatar: '',
    balance: 0,
    status: 'active',
  })
}

/**
 * @param {Omit<PlatformUserRecord, 'adminId' | 'id'> & { id?: string; adminId?: string }} payload
 */
export function addPlatformUser(payload) {
  const list = readSecrets()
  const username = payload.username.trim()
  if (!username) return { ok: false, message: '请输入用户名' }
  if (list.some((u) => u.username === username)) {
    return { ok: false, message: '用户名已存在' }
  }
  if (!payload.password?.trim()) {
    return { ok: false, message: '请输入密码' }
  }
  const rec = normalizeUser({
    ...payload,
    adminId: payload.adminId || genUserAdminId(),
    id: payload.id || `user-${username}`,
  })
  list.unshift(rec)
  writeAll(list)
  return { ok: true, data: rec }
}

/**
 * @param {string} id
 * @param {Partial<PlatformUserRecord> & { password?: string }} patch
 */
export function updatePlatformUser(id, patch) {
  const list = readSecrets()
  const idx = list.findIndex((u) => u.id === id)
  if (idx < 0) return { ok: false, message: '用户不存在' }
  const current = list[idx]
  const nextPassword = patch.password?.trim() ? patch.password.trim() : current.password
  list[idx] = normalizeUser({
    ...current,
    ...patch,
    password: nextPassword,
    id: current.id,
    adminId: current.adminId,
    username: current.username,
  })
  writeAll(list)
  return { ok: true, data: list[idx] }
}

/** @param {string[]} ids */
export function deletePlatformUsers(ids) {
  const set = new Set(ids)
  const next = readSecrets().filter((u) => !set.has(u.id))
  if (next.length === readSecrets().length) {
    return { ok: false, message: '未找到要删除的用户' }
  }
  writeAll(next)
  return { ok: true }
}
