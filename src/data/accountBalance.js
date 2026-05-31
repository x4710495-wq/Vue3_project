import { getAuthUser, patchAuthUser } from '@/composables/useAuth'
import { profileVersion } from '@/data/profileStore'
import {
  addUserBalance,
  getPlatformUserByUsername,
  getUserBalance,
  setUserBalance as setPlatformUserBalance,
} from '@/data/platformUsersStore'

const BALANCE_KEY = 'hk_account_balance'
const RECHARGE_LOG_KEY = 'hk_recharge_records'

export const DEFAULT_BALANCE = 722

function currentUsername() {
  return getAuthUser()?.username?.trim() || ''
}

function isApiUser() {
  return !!getAuthUser()?.userId
}

function legacyGetBalance() {
  try {
    const raw = localStorage.getItem(BALANCE_KEY)
    if (raw === null) return DEFAULT_BALANCE
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : DEFAULT_BALANCE
  } catch {
    return DEFAULT_BALANCE
  }
}

export function getBalance() {
  if (isApiUser()) {
    return Math.round((Number(getAuthUser()?.balance) || 0) * 100) / 100
  }
  const username = currentUsername()
  if (username && getPlatformUserByUsername(username)) {
    return getUserBalance(username)
  }
  return legacyGetBalance()
}

export function setBalance(value) {
  const n = Math.max(0, Math.round(Number(value) * 100) / 100)
  if (isApiUser()) {
    patchAuthUser({ balance: n })
    profileVersion.value += 1
    return n
  }
  const username = currentUsername()
  if (username && getPlatformUserByUsername(username)) {
    setPlatformUserBalance(username, n)
    return n
  }
  localStorage.setItem(BALANCE_KEY, String(n))
  return n
}

export function addBalance(delta) {
  return setBalance(getBalance() + Number(delta))
}

/**
 * @typedef {{ id: string; amount: number; method: 'alipay' | 'wechat'; success: boolean; at: string }} RechargeRecord
 */

/** @returns {RechargeRecord[]} */
export function getRechargeRecords() {
  try {
    const raw = localStorage.getItem(RECHARGE_LOG_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

/** @param {Omit<RechargeRecord, 'id' | 'at'> & { at?: string }} rec */
export function appendRechargeRecord(rec) {
  const list = getRechargeRecords()
  const item = {
    id: `rc-${Date.now()}`,
    amount: rec.amount,
    method: rec.method,
    success: rec.success,
    at: rec.at ?? new Date().toISOString(),
  }
  list.unshift(item)
  localStorage.setItem(RECHARGE_LOG_KEY, JSON.stringify(list.slice(0, 100)))
}
