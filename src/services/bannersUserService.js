import { fetchUserBanners } from '@/api/banner'
import { mapApiBannerToCarousel } from '@/utils/bannerMapper'

/**
 * 用户端首页轮播（仅显示状态，接口已过滤并按 sortOrder 升序）
 */
export async function loadUserBanners() {
  const rows = await fetchUserBanners()
  const list = Array.isArray(rows) ? rows : []
  return list
    .map((r) => mapApiBannerToCarousel(r))
    .sort((a, b) => a.sortOrder - b.sortOrder)
}
