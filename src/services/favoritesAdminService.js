import { batchDeleteAdminFavorites, fetchAdminFavoriteStatistics } from '@/api/favorite'
import { favoritesVersion } from '@/data/favoritesVersion'

function bump() {
  favoritesVersion.value += 1
}

/**
 * @param {{
 *   serviceName?: string
 *   orderBy?: string
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminFavoriteStatistics(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
    orderBy: query.orderBy || 'favoriteCount',
  }
  if (query.serviceName) params.serviceName = query.serviceName

  const data = await fetchAdminFavoriteStatistics(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => ({
      serviceId: String(r.serviceId),
      serviceName: r.serviceName || '',
      favoriteCount: r.favoriteCount ?? 0,
      categoryName: r.categoryName || '',
    })),
  }
}

/**
 * @param {{ userId?: number, serviceId?: number }} payload
 */
export async function removeAdminFavoritesBatch(payload) {
  const result = await batchDeleteAdminFavorites(payload)
  bump()
  return result
}
