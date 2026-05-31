import {
  createAdminHomeTip,
  deleteAdminHomeTip,
  fetchAdminHomeTipById,
  fetchAdminHomeTipsPage,
  patchAdminHomeTipStatus,
  updateAdminHomeTip,
} from '@/api/homeTip'
import { homeTipFilterToApiStatus, mapApiHomeTipToAdminRow } from '@/utils/homeTipMapper'
import { formatDateTimeForApi } from '@/utils/orderMapper'
import { homeTipsVersion } from '@/data/homeTipsVersion'

function bump() {
  homeTipsVersion.value += 1
}

/**
 * @param {{
 *   title?: string
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminHomeTipsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.title) params.title = query.title
  const apiStatus = homeTipFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchAdminHomeTipsPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiHomeTipToAdminRow(r)),
  }
}

/** @param {string | number} id */
export async function loadAdminHomeTipDetail(id) {
  const row = await fetchAdminHomeTipById(Number(id))
  return mapApiHomeTipToAdminRow(row)
}

/**
 * @param {{
 *   title: string
 *   coverImage?: string
 *   content: string
 *   status?: number
 *   publishedAt?: string
 * }} payload
 */
export async function createHomeTipByAdmin(payload) {
  await createAdminHomeTip({
    title: payload.title.trim(),
    coverImage: payload.coverImage?.trim() || undefined,
    content: payload.content,
    status: payload.status ?? 1,
    publishedAt: formatDateTimeForApi(payload.publishedAt),
  })
  bump()
}

/**
 * @param {string | number} id
 * @param {{
 *   title?: string
 *   coverImage?: string
 *   content?: string
 *   status?: number
 *   publishedAt?: string
 * }} payload
 */
export async function updateHomeTipByAdmin(id, payload) {
  const body = { id: Number(id) }
  if (payload.title !== undefined) body.title = payload.title.trim()
  if (payload.coverImage !== undefined) {
    body.coverImage = payload.coverImage?.trim() || ''
  }
  if (payload.content !== undefined) body.content = payload.content
  if (payload.status !== undefined) body.status = payload.status
  if (payload.publishedAt !== undefined) {
    const publishedAt = formatDateTimeForApi(payload.publishedAt)
    if (publishedAt) body.publishedAt = publishedAt
  }
  await updateAdminHomeTip(body)
  bump()
}

/**
 * @param {string | number} id
 * @param {number} status
 */
export async function setHomeTipStatusByAdmin(id, status) {
  await patchAdminHomeTipStatus(Number(id), { status })
  bump()
}

/** @param {string | number} id */
export async function deleteHomeTipByAdmin(id) {
  await deleteAdminHomeTip(Number(id))
  bump()
}

/**
 * @param {(string | number)[]} ids
 */
export async function deleteHomeTipsByAdmin(ids) {
  await Promise.all(ids.map((id) => deleteAdminHomeTip(Number(id))))
  bump()
}
