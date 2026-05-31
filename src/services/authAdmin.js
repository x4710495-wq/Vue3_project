import {
  loginAdmin,
  fetchAdminById,
  changeAdminPassword,
} from '@/api/admin'
import { uploadFile } from '@/api/upload'
import { clearAuthToken, setAuthToken } from '@/api/http'
import { ADMIN_SESSION_KEY, AUTH_ADMIN_TOKEN_KEY } from '@/config/api'
import { setAdminUser, clearAdminUser, getAdminUser } from '@/composables/useAdminAuth'
import { mapApiAdminToManager } from '@/utils/adminMapper'
import { adminManagersVersion } from '@/data/adminManagersStore'
import { shallowRef } from 'vue'

export const adminSessionVersion = shallowRef(0)

function bump() {
  adminSessionVersion.value += 1
  adminManagersVersion.value += 1
}

/** @param {import('@/api/admin').ApiAdmin} admin */
function saveAdminSession(admin, token) {
  setAuthToken(token, AUTH_ADMIN_TOKEN_KEY)
  const profile = mapApiAdminToManager(admin)
  sessionStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({ token, adminId: admin.id, profile }),
  )
  bump()
  return profile
}

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearAdminSession() {
  clearAuthToken(AUTH_ADMIN_TOKEN_KEY)
  sessionStorage.removeItem(ADMIN_SESSION_KEY)
  bump()
}

/**
 * @param {{ username: string, password: string }} payload
 */
export async function apiAdminLogin(payload) {
  const data = await loginAdmin(payload)
  setAuthToken(data.token, AUTH_ADMIN_TOKEN_KEY)
  const admin = await fetchAdminById(data.adminId)
  saveAdminSession(admin, data.token)

  setAdminUser({
    username: data.username,
    role: 'admin',
    displayName: data.realName,
    adminId: data.adminId,
    isSuperAdmin: data.role === 1,
    useApi: true,
  })

  return mapApiAdminToManager(admin)
}

export function apiAdminLogout() {
  clearAdminSession()
  clearAdminUser()
}

/** @returns {import('@/data/adminManagersStore').AdminManagerRecord | null} */
export function getCurrentAdminProfile() {
  adminSessionVersion.value
  return getAdminSession()?.profile ?? null
}

export async function refreshCurrentAdmin() {
  const session = getAdminSession()
  if (!session?.adminId) return null
  const admin = await fetchAdminById(session.adminId)
  saveAdminSession(admin, session.token)
  const u = getAdminUser()
  if (u?.useApi) {
    setAdminUser({
      ...u,
      displayName: admin.realName,
      isSuperAdmin: admin.role === 1,
    })
  }
  return mapApiAdminToManager(admin)
}

/**
 * @param {{ oldPassword: string, newPassword: string }} payload
 */
export async function apiChangeAdminPassword(payload) {
  await changeAdminPassword(payload)
}

/**
 * @param {File} file
 */
export async function apiUploadAdminAvatar(file) {
  return uploadFile(file, AUTH_ADMIN_TOKEN_KEY)
}
