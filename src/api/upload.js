import { AUTH_TOKEN_KEY } from '@/config/api'
import { buildRequestUrl, getRequestAuthHeaders } from '@/api/http'

/**
 * 上传文件到 Sealos 对象存储（POST /upload，与服务分类/家政服务相同）
 * @param {File} file
 * @returns {Promise<string>} 完整可访问 URL，请原样写入业务字段（勿截断桶名路径）
 */
/**
 * @param {File} file
 * @param {string} [tokenKey]
 */
export async function uploadFile(file, tokenKey = AUTH_TOKEN_KEY) {
  const form = new FormData()
  form.append('file', file)

  const headers = getRequestAuthHeaders(tokenKey)

  let res
  try {
    res = await fetch(buildRequestUrl('/upload'), {
      method: 'POST',
      headers,
      body: form,
    })
  } catch {
    throw new Error('上传失败，请检查网络')
  }

  const payload = await res.json()
  if (!res.ok || payload.code !== 1) {
    throw new Error(payload.msg || '上传失败')
  }
  const url = normalizeUploadData(payload.data)
  if (!url) {
    throw new Error('上传成功但未返回文件地址')
  }
  return url
}

/**
 * @param {unknown} data
 * @returns {string}
 */
function normalizeUploadData(data) {
  if (typeof data === 'string') return data.trim()
  if (data && typeof data === 'object') {
    const o = /** @type {Record<string, unknown>} */ (data)
    for (const key of ['url', 'path', 'fileUrl', 'imageUrl']) {
      const v = o[key]
      if (typeof v === 'string' && v.trim()) return v.trim()
    }
  }
  return ''
}
