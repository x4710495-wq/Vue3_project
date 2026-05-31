import { shallowRef } from 'vue'

const STORAGE_KEY = 'hk_admin_managers'

/** 演示：与后端约定的超级管理员账号，后续由接口下发 */
export const SUPER_ADMIN_USERNAME = 'admin'

export const adminManagersVersion = shallowRef(0)

function bump() {
  adminManagersVersion.value += 1
}

/**
 * @typedef {{
 *   adminId: string
 *   id: string
 *   username: string
 *   password: string
 *   nickname: string
 *   avatar: string
 *   phone: string
 *   email: string
 *   isSuperAdmin: boolean
 *   role?: number
 *   status?: number
 *   lastLoginAt?: string
 *   lastLoginIp?: string
 * }} AdminManagerRecord
 */

function genManagerAdminId() {
  return `19000${Date.now()}${Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, '0')}`
}

/** @returns {AdminManagerRecord[]} */
function defaultManagers() {
  return [
    {
      adminId: '1900000000000000001',
      id: 'mgr-admin',
      username: SUPER_ADMIN_USERNAME,
      password: '123456',
      nickname: '管理员',
      avatar: 'https://picsum.photos/seed/admin-manager-cat/80/80',
      phone: '',
      email: '',
      isSuperAdmin: true,
    },
  ]
}

/** @param {unknown} raw */
function normalizeManager(raw) {
  const o = /** @type {Record<string, unknown>} */ (raw)
  const username = String(o.username || '').trim()
  return {
    adminId: String(o.adminId || genManagerAdminId()),
    id: String(o.id || `mgr-${username || Date.now()}`),
    username,
    password: String(o.password || '123456'),
    nickname: String(o.nickname || '管理员'),
    avatar: String(o.avatar || `https://picsum.photos/seed/mgr-${username}/80/80`),
    phone: String(o.phone || ''),
    email: String(o.email || ''),
    isSuperAdmin: username === SUPER_ADMIN_USERNAME || o.isSuperAdmin === true,
  }
}

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultManagers()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.length) return defaultManagers()
    return parsed.map(normalizeManager)
  } catch {
    return defaultManagers()
  }
}

/** @param {AdminManagerRecord[]} list */
function writeAll(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  bump()
}

/** @param {string} [username] */
export function isSuperAdmin(username) {
  return (username || '').trim() === SUPER_ADMIN_USERNAME
}

/** @returns {AdminManagerRecord[]} */
export function getAdminManagers() {
  return readAll().map((m) => ({
    ...m,
    password: '',
  }))
}

/** @returns {AdminManagerRecord[]} */
function getManagersWithSecrets() {
  return readAll()
}

/**
 * @param {string} username
 * @param {string} password
 */
export function findManagerForLogin(username, password) {
  const u = (username || '').trim()
  if (!u || !password) return null
  const hit = getManagersWithSecrets().find((m) => m.username === u && m.password === password)
  return hit ?? null
}

/**
 * @param {Omit<AdminManagerRecord, 'adminId' | 'id' | 'isSuperAdmin'> & { id?: string; adminId?: string }} payload
 */
export function addAdminManager(payload) {
  const list = getManagersWithSecrets()
  const username = payload.username.trim()
  if (!username) return { ok: false, message: '请输入用户名' }
  if (list.some((m) => m.username === username)) {
    return { ok: false, message: '用户名已存在' }
  }
  if (!payload.password?.trim()) {
    return { ok: false, message: '请输入密码' }
  }
  const rec = normalizeManager({
    ...payload,
    adminId: payload.adminId || genManagerAdminId(),
    id: payload.id || `mgr-${username}`,
    isSuperAdmin: username === SUPER_ADMIN_USERNAME,
  })
  list.unshift(rec)
  writeAll(list)
  return { ok: true, data: rec }
}

/**
 * @param {string} id
 * @param {Partial<AdminManagerRecord> & { password?: string }} patch
 */
export function updateAdminManager(id, patch) {
  const list = getManagersWithSecrets()
  const idx = list.findIndex((m) => m.id === id)
  if (idx < 0) return { ok: false, message: '管理员不存在' }
  const current = list[idx]
  if (patch.username && patch.username !== current.username) {
    if (current.isSuperAdmin) {
      return { ok: false, message: '不可修改超级管理员用户名' }
    }
    if (list.some((m) => m.id !== id && m.username === patch.username)) {
      return { ok: false, message: '用户名已存在' }
    }
  }
  const nextPassword = patch.password?.trim() ? patch.password.trim() : current.password
  list[idx] = normalizeManager({
    ...current,
    ...patch,
    password: nextPassword,
    id: current.id,
    adminId: current.adminId,
    username: current.isSuperAdmin ? current.username : patch.username || current.username,
  })
  writeAll(list)
  return { ok: true, data: list[idx] }
}

/** @param {string[]} ids */
export function deleteAdminManagers(ids) {
  const list = getManagersWithSecrets()
  const set = new Set(ids)
  const targets = list.filter((m) => set.has(m.id))
  if (!targets.length) return { ok: false, message: '未找到要删除的管理员' }
  if (targets.some((m) => m.isSuperAdmin)) {
    return { ok: false, message: '不可删除超级管理员' }
  }
  const next = list.filter((m) => !set.has(m.id))
  writeAll(next)
  return { ok: true }
}
