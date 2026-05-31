const ADMIN_AUTH_KEY = 'hk_admin_user'

/** @typedef {{ username: string, role: 'admin' | 'staff', displayName: string, isSuperAdmin?: boolean, adminId?: number, providerId?: string, serverId?: number, useApi?: boolean }} AdminUser */

/** @returns {AdminUser | null} */
export function getAdminUser() {
  try {
    const raw = sessionStorage.getItem(ADMIN_AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** @param {AdminUser} payload */
export function setAdminUser(payload) {
  sessionStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(payload))
}

export function clearAdminUser() {
  sessionStorage.removeItem(ADMIN_AUTH_KEY)
}

/** 当前登录者是否为超级管理员（API role=1 或演示账号 admin） */
export function isCurrentSuperAdmin() {
  const u = getAdminUser()
  if (!u || u.role !== 'admin') return false
  if (u.useApi) return u.isSuperAdmin === true
  return u.username === 'admin' || u.isSuperAdmin === true
}
