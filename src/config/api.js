/** 后端 API 根地址（默认 /app-api，经 Vite 代理转发，勿用 /api 以免与网关冲突） */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/app-api').replace(/\/$/, '')

/** Sealos 对象存储公网地址 */
export const OSS_PUBLIC_BASE = (import.meta.env.VITE_OSS_PUBLIC_BASE || 'https://objectstorageapi.hzh.sealos.run').replace(
  /\/$/,
  '',
)

/** Sealos 桶路径前缀（与 /upload 返回 URL 中路径一致，如 l9p5sj9x-jzmanager） */
export const OSS_BUCKET = (import.meta.env.VITE_OSS_BUCKET || 'l9p5sj9x-jzmanager').replace(/^\/|\/$/g, '')

export const AUTH_TOKEN_KEY = 'hk_auth_token'
export const AUTH_SERVER_TOKEN_KEY = 'hk_server_token'
export const SERVER_SESSION_KEY = 'hk_server_session'
export const AUTH_ADMIN_TOKEN_KEY = 'hk_admin_token'
export const ADMIN_SESSION_KEY = 'hk_admin_session'
