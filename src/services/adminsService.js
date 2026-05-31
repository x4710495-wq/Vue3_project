import {
  deleteAdminById,
  fetchAdminById,
  fetchAdminsPage,
  registerAdmin,
  updateAdmin,
  patchAdminStatus,
} from '@/api/admin'
import { mapApiAdminToManager } from '@/utils/adminMapper'
import { adminManagersVersion } from '@/data/adminManagersStore'

/**
 * @param {{
 *   username?: string
 *   realName?: string
 *   role?: '' | 1 | 2
 *   status?: '' | 'active' | 'inactive'
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.username) params.username = query.username
  if (query.realName) params.realName = query.realName
  if (query.role === 1 || query.role === 2) params.role = query.role
  if (query.status === 'active') params.status = 1
  if (query.status === 'inactive') params.status = 0

  const data = await fetchAdminsPage(params)
  adminManagersVersion.value += 1
  return {
    total: data.total,
    rows: data.rows.map(mapApiAdminToManager),
  }
}

/**
 * @param {{
 *   username: string
 *   password: string
 *   realName: string
 *   avatar?: string
 *   role: 1 | 2
 * }} payload
 */
export async function createAdmin(payload) {
  await registerAdmin(payload)
  adminManagersVersion.value += 1
}

/**
 * @param {string} id
 * @param {{
 *   realName?: string
 *   avatar?: string
 *   role?: 1 | 2
 *   password?: string
 *   status?: 'active' | 'inactive'
 * }} patch
 */
export async function saveAdminFromSuper(id, patch) {
  const body = { id: Number(id) }
  if (patch.realName !== undefined) body.realName = patch.realName
  if (patch.avatar !== undefined) body.avatar = patch.avatar
  if (patch.role !== undefined) body.role = patch.role
  if (patch.password) body.password = patch.password
  if (patch.status === 'active') body.status = 1
  if (patch.status === 'inactive') body.status = 0

  await updateAdmin(body)
  adminManagersVersion.value += 1
  return mapApiAdminToManager(await fetchAdminById(Number(id)))
}

/** @param {string[]} ids */
export async function removeAdmins(ids) {
  for (const id of ids) {
    await deleteAdminById(Number(id))
  }
  adminManagersVersion.value += 1
}

/**
 * @param {string} id
 * @param {'active' | 'inactive'} status
 */
export async function toggleAdminStatus(id, status) {
  await patchAdminStatus(Number(id), status === 'active' ? 1 : 0)
  adminManagersVersion.value += 1
}
