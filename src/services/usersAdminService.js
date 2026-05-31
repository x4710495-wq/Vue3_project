import {
  deleteUserById,
  fetchUserByIdForAdmin,
  fetchUsersPage,
  registerUserAsAdmin,
  updateUser,
} from '@/api/user'
import { mapApiUserToPlatform, platformStatusToApi } from '@/utils/userMapper'
import { platformUsersVersion } from '@/data/platformUsersStore'

/**
 * @param {{
 *   username?: string
 *   email?: string
 *   status?: '' | 'active' | 'inactive'
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadUsersPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.username) params.username = query.username
  if (query.email) params.email = query.email
  if (query.status === 'active') params.status = 1
  if (query.status === 'inactive') params.status = 0

  const data = await fetchUsersPage(params)
  platformUsersVersion.value += 1
  return {
    total: data.total,
    rows: data.rows.map(mapApiUserToPlatform),
  }
}

/**
 * @param {{
 *   username: string
 *   password: string
 *   email?: string
 *   avatar?: string
 * }} payload
 */
export async function createUserFromAdmin(payload) {
  await registerUserAsAdmin(payload)
  platformUsersVersion.value += 1
}

/**
 * @param {string} id
 * @param {{
 *   email?: string
 *   avatar?: string
 *   password?: string
 *   status?: 'active' | 'inactive'
 * }} patch
 */
export async function saveUserFromAdmin(id, patch) {
  const body = { id: Number(id) }
  if (patch.email !== undefined) body.email = patch.email
  if (patch.avatar !== undefined) body.avatar = patch.avatar
  if (patch.password) body.password = patch.password
  if (patch.status !== undefined) body.status = platformStatusToApi(patch.status)

  await updateUser(body)
  platformUsersVersion.value += 1
  return mapApiUserToPlatform(await fetchUserByIdForAdmin(Number(id)))
}

/** @param {string[]} ids */
export async function removeUsers(ids) {
  for (const id of ids) {
    await deleteUserById(Number(id))
  }
  platformUsersVersion.value += 1
}
