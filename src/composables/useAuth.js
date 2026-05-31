const AUTH_KEY = 'hk_user'

/**
 * @typedef {{
 *   userId?: number
 *   username: string
 *   token?: string
 *   balance?: number
 *   email?: string
 *   avatar?: string
 * }} AuthUser
 */

export function getAuthUser() {
  try {
    const raw = sessionStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setAuthUser(payload) {
  try {
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(payload))
  } catch {
    throw new Error('无法保存登录状态，请关闭无痕模式或允许本站使用浏览器存储')
  }
}

export function clearAuthUser() {
  sessionStorage.removeItem(AUTH_KEY)
}

/** @param {Partial<AuthUser>} patch */
export function patchAuthUser(patch) {
  const cur = getAuthUser()
  if (!cur) return
  setAuthUser({ ...cur, ...patch })
}

/** @returns {number | null} */
export function getCurrentUserId() {
  const user = getAuthUser()
  if (!user) return null
  const raw = user.userId ?? /** @type {{ id?: number }} */ (user).id
  if (raw == null || raw === '') return null
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}
