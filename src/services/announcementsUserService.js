import { fetchAnnouncementById, fetchAnnouncements } from '@/api/announcement'
import { mapApiAnnouncementToMarquee } from '@/utils/announcementMapper'
import { homeNoticesVersion } from '@/data/homeNoticesVersion'

/**
 * @param {{ limit?: number }} [opts]
 */
export async function loadUserAnnouncements(opts = {}) {
  const rows = await fetchAnnouncements(
    opts.limit != null ? { limit: opts.limit } : {},
  )
  return (rows || []).map((r) => mapApiAnnouncementToMarquee(r))
}

/** @param {string | number} id */
export async function loadUserAnnouncementDetail(id) {
  const data = await fetchAnnouncementById(Number(id))
  return mapApiAnnouncementToMarquee(data)
}

export function bumpHomeNotices() {
  homeNoticesVersion.value += 1
}
