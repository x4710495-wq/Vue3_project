import {
  createAdminAnnouncement,
  deleteAdminAnnouncement,
  fetchAdminAnnouncementById,
  fetchAdminAnnouncementsPage,
  patchAdminAnnouncementStatus,
  updateAdminAnnouncement,
} from '@/api/announcement'
import { formatApiDateTime } from '@/utils/orderMapper'
import { mapApiAnnouncementToAdmin } from '@/utils/announcementMapper'
import { homeNoticesVersion } from '@/data/homeNoticesVersion'

function bump() {
  homeNoticesVersion.value += 1
}

/**
 * @param {{
 *   title?: string
 *   status?: number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminAnnouncementsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.title) params.title = query.title
  if (query.status !== '' && query.status !== undefined) {
    params.status = Number(query.status)
  }

  const data = await fetchAdminAnnouncementsPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiAnnouncementToAdmin(r)),
  }
}

/** @param {string | number} id */
export async function loadAdminAnnouncementDetail(id) {
  const data = await fetchAdminAnnouncementById(Number(id))
  return mapApiAnnouncementToAdmin(data)
}

/**
 * @param {{
 *   title: string
 *   content: string
 *   status?: number
 *   publishedAt?: string
 * }} payload
 */
export async function createAnnouncement(payload) {
  const body = {
    title: payload.title.trim(),
    content: payload.content.trim(),
    status: payload.status ?? 1,
  }
  if (payload.publishedAt) {
    body.publishedAt = formatApiDateTime(payload.publishedAt)
  }
  await createAdminAnnouncement(body)
  bump()
}

/**
 * @param {string | number} id
 * @param {{
 *   title?: string
 *   content?: string
 *   status?: number
 *   publishedAt?: string
 * }} patch
 */
export async function saveAnnouncement(id, patch) {
  const body = { id: Number(id) }
  if (patch.title !== undefined) body.title = patch.title.trim()
  if (patch.content !== undefined) body.content = patch.content.trim()
  if (patch.status !== undefined) body.status = patch.status
  if (patch.publishedAt) body.publishedAt = formatApiDateTime(patch.publishedAt)

  await updateAdminAnnouncement(body)
  bump()
}

/**
 * @param {string | number} id
 * @param {number} status
 */
export async function setAnnouncementStatus(id, status) {
  await patchAdminAnnouncementStatus(Number(id), status)
  bump()
}

/** @param {string | number} id */
export async function removeAnnouncement(id) {
  await deleteAdminAnnouncement(Number(id))
  bump()
}

/** @param {string[]} ids */
export async function removeAnnouncements(ids) {
  for (const id of ids) {
    await deleteAdminAnnouncement(Number(id))
  }
  bump()
}
