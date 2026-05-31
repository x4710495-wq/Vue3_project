/**
 * 轮播图（/banners、/admin/banners）
 */
export { bannersVersion as homeBannersVersion } from '@/data/bannersVersion'

export {
  bannerStatusOptions,
  bannerStatusTagType,
} from '@/utils/bannerMapper'

export { loadUserBanners } from '@/services/bannersUserService'

export {
  loadAdminBannersPage,
  createBannerByAdmin,
  updateBannerByAdmin,
  setBannerStatusByAdmin,
  deleteBannerByAdmin,
  deleteBannersByAdmin,
} from '@/services/bannersAdminService'
