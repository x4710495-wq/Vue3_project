import { formatApiDateTime } from '@/utils/orderMapper'

/**
 * @typedef {import('@/api/announcement').ApiAnnouncement} ApiAnnouncement
 */

/**
 * @typedef {{
 *   id: string
 *   adminId: string
 *   title: string
 *   content: string
 *   status: number
 *   enabled: boolean
 *   publishedAt: string
 *   createdAt: string
 *   updatedAt: string
 * }} AdminAnnouncementRow
 */

/**
 * @typedef {{
 *   id: string
 *   title: string
 *   content: string
 *   publishedAt: string
 * }} MarqueeAnnouncement
 */

/**
 * @param {ApiAnnouncement} row
 * @returns {AdminAnnouncementRow}
 */
export function mapApiAnnouncementToAdmin(row) {
  const id = String(row.id)
  const status = row.status ?? 1
  return {
    id,
    adminId: id,
    title: row.title || '',
    content: row.content || '',
    status,
    enabled: status === 1,
    publishedAt: formatApiDateTime(row.publishedAt),
    createdAt: formatApiDateTime(row.createdAt),
    updatedAt: formatApiDateTime(row.updatedAt),
  }
}

/**
 * @param {ApiAnnouncement} row
 * @returns {MarqueeAnnouncement}
 */
export function mapApiAnnouncementToMarquee(row) {
  return {
    id: String(row.id),
    title: row.title || '',
    content: row.content || '',
    publishedAt: formatApiDateTime(row.publishedAt),
  }
}
