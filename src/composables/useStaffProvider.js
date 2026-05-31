import { getAdminUser } from '@/composables/useAdminAuth'
import {
  getCurrentServerProfile,
  serverSessionVersion,
} from '@/services/authServer'
import {
  getProviderById,
  getProviderByUsername,
  providersVersion,
} from '@/data/serviceProvidersStore'

/**
 * 当前登录服务者档案（API 登录优先，否则走本地演示数据）
 * @returns {import('@/data/serviceProvidersStore').ServiceProviderRecord | null}
 */
export function getStaffProvider() {
  serverSessionVersion.value
  providersVersion.value
  const admin = getAdminUser()
  if (!admin || admin.role !== 'staff') return null

  if (admin.useApi) {
    return getCurrentServerProfile()
  }
  if (admin.providerId) return getProviderById(admin.providerId)
  return getProviderByUsername(admin.username)
}
