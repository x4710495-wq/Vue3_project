import { findManagerForLogin } from '@/data/adminManagersStore'
import { findProviderStaffLogin } from '@/data/serviceProvidersStore'

/** 演示账号：家政人员 staff；管理员账号由 adminManagersStore 维护 */
const DEMO_ACCOUNTS = [
  {
    username: 'staff',
    password: '123456',
    role: 'staff',
    displayName: '家政服务人员',
  },
]

export const ADMIN_ROLE_OPTIONS = [
  { value: 'admin', label: '管理员' },
  { value: 'staff', label: '家政人员' },
]

export function getAdminRoleLabel(role) {
  return ADMIN_ROLE_OPTIONS.find((o) => o.value === role)?.label ?? role
}

/**
 * @param {string} username
 * @param {string} password
 * @param {'admin' | 'staff'} role
 */
export function validateAdminLogin(username, password, role) {
  const u = (username || '').trim()
  if (!u || !password || !role) return null
  if (role === 'admin') {
    const mgr = findManagerForLogin(u, password)
    if (mgr) {
      return {
        username: mgr.username,
        password,
        role: 'admin',
        displayName: mgr.nickname,
      }
    }
    return null
  }
  if (role === 'staff') {
    const demo = DEMO_ACCOUNTS.find(
      (a) => a.username === u && a.password === password && a.role === 'staff',
    )
    if (demo) return demo
    const provider = findProviderStaffLogin(u, password)
    if (provider) {
      return {
        username: provider.username,
        password,
        role: 'staff',
        displayName: provider.nickname,
        providerId: provider.id,
      }
    }
    return null
  }
  return null
}
