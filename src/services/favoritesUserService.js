import { checkUserFavorite, fetchUserFavoritesPage, toggleUserFavorite } from '@/api/favorite'
import { mapApiFavoriteToCard, normalizeIsFavorited } from '@/utils/favoriteMapper'
import { favoritesVersion } from '@/data/favoritesVersion'

function bump() {
  favoritesVersion.value += 1
}

/**
 * @param {{ page: number, pageSize: number }} query
 */
export async function loadUserFavoritesPage(query) {
  const data = await fetchUserFavoritesPage({
    page: query.page,
    pageSize: query.pageSize,
  })
  bump()
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiFavoriteToCard(r)),
  }
}

/** @param {string | number} serviceId */
export async function checkServiceFavorited(serviceId) {
  const data = await checkUserFavorite(Number(serviceId))
  return normalizeIsFavorited(data)
}

/**
 * @param {string | number} serviceId
 * @returns {Promise<boolean>} 操作后的收藏状态
 */
export async function toggleServiceFavorite(serviceId) {
  const data = await toggleUserFavorite(Number(serviceId))
  bump()
  return normalizeIsFavorited(data)
}
