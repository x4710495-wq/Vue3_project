/**
 * 公告（对接 /announcements、/admin/announcements）
 */
export { homeNoticesVersion } from '@/data/homeNoticesVersion'

export { loadUserAnnouncements, loadUserAnnouncementDetail } from '@/services/announcementsUserService'

export {
  loadAdminAnnouncementsPage,
  loadAdminAnnouncementDetail,
  createAnnouncement,
  saveAnnouncement,
  setAnnouncementStatus,
  removeAnnouncement,
  removeAnnouncements,
} from '@/services/announcementsAdminService'
