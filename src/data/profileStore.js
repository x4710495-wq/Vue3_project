import { shallowRef } from 'vue'
import { getAuthUser } from '@/composables/useAuth'
import { resolveMediaUrl } from '@/utils/media'

const PROFILE_KEY = 'hk_profile'

/** 保存个人信息后递增，供顶栏等依赖刷新 */
export const profileVersion = shallowRef(0)

function defaults() {
  const auth = getAuthUser()
  return {
    nickname: auth?.username || '用户',
    email: auth?.email || '',
    phone: '',
    avatar: auth?.avatar || '',
  }
}

export function getProfile() {
  const base = defaults()
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    const local = raw ? JSON.parse(raw) : {}
    const merged = { ...base, ...local }
    merged.email = authEmailOrLocal(merged.email)
    merged.avatar = resolveMediaUrl(authAvatarOrLocal(merged.avatar))
    merged.nickname = merged.nickname || getAuthUser()?.username || '用户'
    return merged
  } catch {
    return {
      ...base,
      email: authEmailOrLocal(base.email),
      avatar: resolveMediaUrl(authAvatarOrLocal(base.avatar)),
    }
  }
}

function authEmailOrLocal(localEmail) {
  const auth = getAuthUser()
  if (auth?.userId) return auth.email || localEmail || ''
  return localEmail || ''
}

function authAvatarOrLocal(localAvatar) {
  const auth = getAuthUser()
  if (auth?.userId) return auth.avatar || localAvatar || ''
  return localAvatar || ''
}

export function saveProfile(partial) {
  const auth = getAuthUser()
  const next = { ...getProfile(), ...partial }
  const localOnly = {
    nickname: next.nickname,
    phone: next.phone,
  }
  if (!auth?.userId) {
    localOnly.email = next.email
    localOnly.avatar = partial.avatar?.startsWith('data:') ? partial.avatar : next.avatar
  }
  localStorage.setItem(PROFILE_KEY, JSON.stringify(localOnly))
  profileVersion.value += 1
}

/** @deprecated 演示本地密码，接入 API 后请使用服务端修改密码 */
export function getLoginPassword() {
  return localStorage.getItem('hk_login_password_demo') || '123456'
}

/** @deprecated */
export function setLoginPassword(pwd) {
  localStorage.setItem('hk_login_password_demo', pwd)
  profileVersion.value += 1
}
