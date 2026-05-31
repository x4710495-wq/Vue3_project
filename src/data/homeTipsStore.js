/**
 * 居家贴士（/home-tips、/admin/home-tips）
 */
export { homeTipsVersion } from '@/data/homeTipsVersion'

export {
  homeTipStatusOptions,
  homeTipStatusTagType,
  tipCoverUrl,
  htmlToParagraphs,
  paragraphsToHtml,
} from '@/utils/homeTipMapper'

export { loadUserHomeTipsPage, loadUserHomeTipDetail } from '@/services/homeTipsUserService'

export {
  loadAdminHomeTipsPage,
  loadAdminHomeTipDetail,
  createHomeTipByAdmin,
  updateHomeTipByAdmin,
  setHomeTipStatusByAdmin,
  deleteHomeTipByAdmin,
  deleteHomeTipsByAdmin,
} from '@/services/homeTipsAdminService'
