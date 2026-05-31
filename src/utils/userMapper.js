import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/user').ApiUser} ApiUser
 * @typedef {import('@/data/platformUsersStore').PlatformUserRecord} PlatformUserRecord
 */

/**
 * @param {ApiUser} row
 * @returns {Omit<PlatformUserRecord, 'password'>}
 */
export function mapApiUserToPlatform(row) {
  const username = row.username || ''
  return {
    adminId: String(row.id),
    id: String(row.id),
    username,
    nickname: username,
    phone: '',
    email: row.email || '',
    avatar: resolveMediaUrl(row.avatar || ''),
    balance: Math.round((Number(row.balance) || 0) * 100) / 100,
    status: row.status === 1 ? 'active' : 'inactive',
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

/** @param {'active' | 'inactive'} status */
export function platformStatusToApi(status) {
  return status === 'active' ? 1 : 0
}
