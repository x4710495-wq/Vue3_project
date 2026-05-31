import { fetchUserById, loginUser, registerUser, updateUser } from '@/api/user'
import { uploadFile } from '@/api/upload'
import { setAuthToken, clearAuthToken, getAuthToken } from '@/api/http'
import { setAuthUser, getAuthUser, clearAuthUser } from '@/composables/useAuth'
import { profileVersion } from '@/data/profileStore'
import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/user').ApiUser} ApiUser
 */

/**
 * @param {import('@/api/user').LoginResult} data
 */
function mapLoginToSession(data) {
  setAuthToken(data.token)
  setAuthUser({
    userId: Number(data.userId),
    username: data.username,
    token: data.token,
    balance: Number(data.balance) || 0,
    email: data.email || '',
    avatar: data.avatar || '',
  })
  profileVersion.value += 1
  return getAuthUser()
}

/**
 * @param {ApiUser} user
 */
function mapUserToSession(user, token) {
  const existing = getAuthUser()
  setAuthToken(token || existing?.token || '')
  setAuthUser({
    userId: Number(user.id),
    username: user.username,
    token: token || existing?.token || '',
    balance: Number(user.balance) || 0,
    email: user.email || '',
    avatar: user.avatar || '',
  })
  profileVersion.value += 1
  return getAuthUser()
}

/**
 * @param {{ username: string, password: string }} payload
 */
export async function apiLogin(payload) {
  const data = await loginUser(payload)
  return mapLoginToSession(data)
}

/**
 * @param {{ username: string, password: string, email?: string, avatar?: string }} payload
 */
export async function apiRegister(payload) {
  await registerUser(payload)
}

/**
 * 刷新当前登录用户信息（余额、头像等）
 */
export async function refreshCurrentUser() {
  const auth = getAuthUser()
  const userId = auth?.userId ?? auth?.id
  if (userId == null) return null
  const user = await fetchUserById(Number(userId))
  return mapUserToSession(user, auth.token)
}

/** 确保 session 含有效 userId（与 token、用户名一致），供订单等接口使用 */
export async function ensureUserSession() {
  const auth = getAuthUser()
  const token = getAuthToken()
  if (!token) return null

  let userId = auth?.userId ?? auth?.id
  if (userId == null) {
    return refreshCurrentUser()
  }

  userId = Number(userId)
  if (auth.userId == null) {
    setAuthUser({ ...auth, userId })
  }

  if (auth?.username) {
    try {
      const profile = await fetchUserById(userId)
      if (profile.username && profile.username !== auth.username) {
        apiLogout()
        throw new Error('登录状态异常，请重新登录')
      }
      if (Number(profile.id) !== userId) {
        setAuthUser({ ...getAuthUser(), userId: Number(profile.id) })
      }
    } catch (e) {
      if (e instanceof Error && e.message === '登录状态异常，请重新登录') throw e
    }
  }

  return getAuthUser()
}

export function apiLogout() {
  clearAuthToken()
  clearAuthUser()
  profileVersion.value += 1
}

/**
 * @param {{ email?: string, avatar?: string, password?: string }} patch
 */
export async function apiUpdateProfile(patch) {
  const auth = getAuthUser()
  if (!auth?.userId) throw new Error('请先登录')

  let avatar = patch.avatar
  if (avatar && avatar.startsWith('data:')) {
    throw new Error('头像尚未上传完成')
  }

  const body = { id: auth.userId }
  if (patch.email !== undefined) body.email = patch.email
  if (avatar !== undefined) body.avatar = avatar
  if (patch.password) body.password = patch.password

  await updateUser(body)
  return refreshCurrentUser()
}

/**
 * 上传头像并返回存储用 URL（完整 OSS 地址）
 * @param {File} file
 */
export async function apiUploadAvatar(file) {
  return uploadFile(file)
}

/** @returns {string} */
export function getCurrentAvatarUrl() {
  const auth = getAuthUser()
  return resolveMediaUrl(auth?.avatar || '')
}

/** @returns {number} */
export function getCurrentBalance() {
  const auth = getAuthUser()
  return auth?.userId ? Number(auth.balance) || 0 : 0
}
