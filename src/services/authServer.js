import { loginServer, fetchServerById, updateServer } from '@/api/server'
import { uploadFile } from '@/api/upload'
import {
  AUTH_SERVER_TOKEN_KEY,
  clearAuthToken,
  setAuthToken,
} from '@/api/http'
import { SERVER_SESSION_KEY } from '@/config/api'
import { setAdminUser, clearAdminUser, getAdminUser } from '@/composables/useAdminAuth'
import { mapApiServerToProvider } from '@/utils/serverMapper'
import { getServerCertExtra } from '@/data/serverCertLocal'
import {
  loadMyCertificationStatus,
  submitServerCertification,
} from '@/services/certificationsStaffService'
import { resolveMediaUrl } from '@/utils/media'
import { providersVersion } from '@/data/serviceProvidersStore'
import { shallowRef } from 'vue'

export const serverSessionVersion = shallowRef(0)

/**
 * @typedef {import('@/api/server').ServerLoginResult} ServerLoginResult
 */

function bump() {
  serverSessionVersion.value += 1
  providersVersion.value += 1
}

/** @param {import('@/api/server').ApiServer} server */
async function saveServerSession(server, token) {
  setAuthToken(token, AUTH_SERVER_TOKEN_KEY)
  const extra = await buildServerProfileExtra(server.id)
  const profile = mapApiServerToProvider(server, extra)
  sessionStorage.setItem(
    SERVER_SESSION_KEY,
    JSON.stringify({
      token,
      serverId: server.id,
      profile,
    }),
  )
  bump()
  return profile
}

export function getServerSession() {
  try {
    const raw = sessionStorage.getItem(SERVER_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearServerSession() {
  clearAuthToken(AUTH_SERVER_TOKEN_KEY)
  sessionStorage.removeItem(SERVER_SESSION_KEY)
  bump()
}

/**
 * @param {{ username: string, password: string }} payload
 */
export async function apiServerLogin(payload) {
  const data = await loginServer(payload)
  setAuthToken(data.token, AUTH_SERVER_TOKEN_KEY)
  const server = await fetchServerById(data.serverId)
  const profile = await saveServerSession(server, data.token)

  setAdminUser({
    username: data.username,
    role: 'staff',
    displayName: data.realName,
    providerId: String(data.serverId),
    serverId: data.serverId,
    useApi: true,
  })

  return profile
}

export function apiServerLogout() {
  clearServerSession()
  clearAdminUser()
}

/**
 * @returns {import('@/data/serviceProvidersStore').ServiceProviderRecord | null}
 */
export function getCurrentServerProfile() {
  serverSessionVersion.value
  const session = getServerSession()
  if (session?.profile) return session.profile

  const admin = getAdminUser()
  if (admin?.useApi && admin.serverId) {
    return session?.profile ?? null
  }
  return null
}

/** 合并认证申请状态到 profile 扩展字段 */
async function buildServerProfileExtra(serverId) {
  const localExtra = getServerCertExtra(String(serverId))
  try {
    const certExtra = await loadMyCertificationStatus()
    return {
      ...localExtra,
      certStatus: certExtra.certStatus,
      certRemark: certExtra.certRemark,
      realName: certExtra.realName,
      phone: certExtra.phone,
      contactAddress: certExtra.contactAddress,
      idCardFront: certExtra.idCardFront,
      qualificationCert: certExtra.qualificationCert,
    }
  } catch {
    return localExtra
  }
}

/** 刷新当前服务者资料 */
export async function refreshCurrentServer() {
  const session = getServerSession()
  if (!session?.serverId) return null
  const server = await fetchServerById(session.serverId)
  const extra = await buildServerProfileExtra(server.id)
  const profile = mapApiServerToProvider(server, extra)
  sessionStorage.setItem(
    SERVER_SESSION_KEY,
    JSON.stringify({
      ...session,
      profile,
    }),
  )
  bump()
  return profile
}

/**
 * @param {{
 *   realName?: string
 *   phone?: string
 *   address?: string
 *   email?: string
 *   idCardFront?: string
 *   password?: string
 * }} patch
 */
export async function apiUpdateCurrentServer(patch) {
  const session = getServerSession()
  if (!session?.serverId) throw new Error('请先登录服务者账号')

  const body = { id: session.serverId }
  if (patch.realName !== undefined) body.realName = patch.realName
  if (patch.phone !== undefined) body.phone = patch.phone
  if (patch.address !== undefined) body.address = patch.address
  if (patch.email !== undefined) body.email = patch.email
  if (patch.idCardFront !== undefined) body.idCardFront = patch.idCardFront
  if (patch.password) body.password = patch.password

  await updateServer(body)
  return refreshCurrentServer()
}

/**
 * @param {File} file
 */
export async function apiUploadServerFile(file) {
  return uploadFile(file, AUTH_SERVER_TOKEN_KEY)
}

/**
 * 提交实名认证申请
 * @param {{
 *   realName: string
 *   phone: string
 *   contactAddress: string
 *   idCardFront: string
 *   qualificationCert?: string
 * }} form
 */
export async function apiSubmitServerCert(form) {
  const session = getServerSession()
  if (!session?.serverId) throw new Error('请先登录')

  if (form.idCardFront.startsWith('data:')) {
    throw new Error('请等待身份证正面上传完成')
  }
  if (form.qualificationCert?.startsWith('data:')) {
    throw new Error('请等待资格证书上传完成')
  }

  await submitServerCertification({
    realName: form.realName,
    phone: form.phone,
    contactAddress: form.contactAddress,
    idCardFront: form.idCardFront,
    qualificationCert: form.qualificationCert,
  })

  return refreshCurrentServer()
}

/** 上传认证图片并返回可预览 URL */
export async function apiUploadServerCertImage(file) {
  const path = await apiUploadServerFile(file)
  return resolveMediaUrl(path)
}
