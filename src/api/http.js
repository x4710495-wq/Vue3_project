import {
  API_BASE_URL,
  AUTH_TOKEN_KEY,
  AUTH_SERVER_TOKEN_KEY,
  AUTH_ADMIN_TOKEN_KEY,
  SERVER_SESSION_KEY,
  ADMIN_SESSION_KEY,
} from '@/config/api'
import { getCurrentUserId } from '@/composables/useAuth'

export { AUTH_SERVER_TOKEN_KEY }

/**
 * @typedef {{ code: number, msg?: string, data?: T }} ApiResult
 * @template T
 */

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {{ code?: number, status?: number }} [meta]
   */
  constructor(message, meta = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = meta.code
    this.status = meta.status
  }
}

/** @param {string} [storageKey] */
export function getAuthToken(storageKey = AUTH_TOKEN_KEY) {
  return sessionStorage.getItem(storageKey) || ''
}

/** @param {string} token @param {string} [storageKey] */
export function setAuthToken(token, storageKey = AUTH_TOKEN_KEY) {
  try {
    if (token) sessionStorage.setItem(storageKey, token)
    else sessionStorage.removeItem(storageKey)
  } catch {
    throw new Error('无法保存登录凭证，请允许本站使用浏览器存储')
  }
}

/** @param {string} [storageKey] */
export function clearAuthToken(storageKey = AUTH_TOKEN_KEY) {
  sessionStorage.removeItem(storageKey)
}

/**
 * @param {unknown} payload
 */
export function isApiSuccess(payload) {
  return payload && typeof payload === 'object' && /** @type {{ code: number }} */ (payload).code === 1
}

/**
 * @param {unknown} payload
 * @returns {string}
 */
export function getApiMessage(payload, fallback = '请求失败') {
  if (payload && typeof payload === 'object' && 'msg' in payload) {
    const msg = /** @type {{ msg?: string }} */ (payload).msg
    if (msg) return msg
  }
  return fallback
}

export function isApiError(err) {
  return err instanceof ApiError || (err && typeof err === 'object' && err.name === 'ApiError')
}

/**
 * @param {string} path
 */
/**
 * 按 token 类型附加后端要求的身份请求头
 * @param {Record<string, string>} headers
 * @param {string} tokenKey
 */
function attachIdentityHeaders(headers, tokenKey) {
  if (tokenKey === AUTH_TOKEN_KEY) {
    const userId = getCurrentUserId()
    if (userId != null) {
      headers['X-User-Id'] = String(userId)
    }
    return
  }
  if (tokenKey === AUTH_SERVER_TOKEN_KEY) {
    try {
      const raw = sessionStorage.getItem(SERVER_SESSION_KEY)
      if (raw) {
        const session = JSON.parse(raw)
        if (session?.serverId != null) {
          headers['X-Server-Id'] = String(session.serverId)
        }
      }
    } catch {
      /* ignore */
    }
    return
  }
  if (tokenKey === AUTH_ADMIN_TOKEN_KEY) {
    try {
      const raw = sessionStorage.getItem(ADMIN_SESSION_KEY)
      if (raw) {
        const session = JSON.parse(raw)
        if (session?.adminId != null) {
          headers['X-Admin-Id'] = String(session.adminId)
        }
      }
    } catch {
      /* ignore */
    }
  }
}

/**
 * @param {string} [tokenKey]
 * @returns {Record<string, string>}
 */
export function getRequestAuthHeaders(tokenKey = AUTH_TOKEN_KEY) {
  const headers = {}
  const token = getAuthToken(tokenKey)
  if (token) headers.token = token
  attachIdentityHeaders(headers, tokenKey)
  return headers
}

export function buildRequestUrl(path) {
  if (path.startsWith('http')) return path
  const base = API_BASE_URL.replace(/\/$/, '')
  const suffix = path.startsWith('/') ? path : `/${path}`
  const combined = `${base}${suffix}`
  if (base.startsWith('http')) return combined
  if (typeof window !== 'undefined') {
    return new URL(combined, window.location.origin).toString()
  }
  return combined
}

/**
 * @template T
 * @param {string} path
 * @param {{
 *   method?: string
 *   params?: Record<string, string | number | boolean | undefined | null>
 *   body?: unknown
 *   headers?: Record<string, string>
 *   auth?: boolean
 *   tokenKey?: string
 * }} [options]
 * @returns {Promise<T>}
 */
export async function request(path, options = {}) {
  const {
    method = 'GET',
    params,
    body,
    headers = {},
    auth = true,
    tokenKey = AUTH_TOKEN_KEY,
  } = options
  const urlString = buildRequestUrl(path)
  const url = new URL(urlString)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    })
  }

  const finalHeaders = { ...headers }
  if (auth) {
    const authHeaders = getRequestAuthHeaders(tokenKey)
    Object.assign(finalHeaders, authHeaders)
  }

  const init = { method, headers: finalHeaders }
  if (body !== undefined && body !== null) {
    if (body instanceof FormData) {
      init.body = body
    } else {
      finalHeaders['Content-Type'] = 'application/json'
      init.body = JSON.stringify(body)
    }
  }

  let res
  try {
    res = await fetch(url.toString(), init)
  } catch {
    const crossOrigin =
      typeof window !== 'undefined' &&
      API_BASE_URL.startsWith('http') &&
      !url.origin.startsWith(window.location.origin)
    throw new ApiError(
      crossOrigin
        ? '无法连接接口服务器（可能被跨域策略拦截），请配置 API 代理或联系后端开启 CORS'
        : '网络异常，请检查网络连接',
    )
  }

  const contentType = res.headers.get('content-type') || ''
  let payload = null
  if (contentType.includes('application/json')) {
    try {
      payload = await res.json()
    } catch {
      throw new ApiError('服务器返回了无效的数据，请确认 API 代理已配置')
    }
  } else {
    const text = await res.text()
    if (!res.ok) {
      if (/invalid cors/i.test(text)) {
        throw new ApiError(
          '跨域被拒绝：请使用 npm run dev 启动，并确保网关未将 /app-api 直连后端（已改用 /app-api 代理路径）',
          { status: res.status },
        )
      }
      throw new ApiError(text || `HTTP ${res.status}`, { status: res.status })
    }
    return /** @type {T} */ (text)
  }

  if (!res.ok) {
    throw new ApiError(getApiMessage(payload, `HTTP ${res.status}`), {
      code: payload?.code,
      status: res.status,
    })
  }

  if (!isApiSuccess(payload)) {
    throw new ApiError(getApiMessage(payload), { code: payload?.code, status: res.status })
  }

  // 部分接口成功时 data 为 null（如 PUT /users），属正常情况
  return /** @type {T} */ (payload.data ?? null)
}
