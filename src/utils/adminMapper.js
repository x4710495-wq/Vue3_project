import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/admin').ApiAdmin} ApiAdmin
 * @typedef {import('@/data/adminManagersStore').AdminManagerRecord} AdminManagerRecord
 */

/**
 * @param {ApiAdmin} row
 * @returns {AdminManagerRecord}
 */
export function mapApiAdminToManager(row) {
  return {
    adminId: String(row.id),
    id: String(row.id),
    username: row.username,
    password: '',
    nickname: row.realName,
    avatar: resolveMediaUrl(row.avatar || ''),
    phone: '',
    email: '',
    isSuperAdmin: row.role === 1,
    role: row.role,
    status: row.status === 1 ? 1 : 0,
    lastLoginAt: row.lastLoginAt || '',
    lastLoginIp: row.lastLoginIp || '',
  }
}

/** @param {1 | 2} role */
export function managerRoleLabel(role) {
  return role === 1 ? '超级管理员' : '普通管理员'
}
