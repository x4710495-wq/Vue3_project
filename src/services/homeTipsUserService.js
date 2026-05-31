import { fetchUserHomeTipById, fetchUserHomeTipsPage } from '@/api/homeTip'
import { mapApiHomeTipToUserDetail, mapApiHomeTipToUserItem } from '@/utils/homeTipMapper'

/**
 * @param {{ page?: number, pageSize?: number }} [query]
 */
export async function loadUserHomeTipsPage(query = {}) {
  const data = await fetchUserHomeTipsPage({
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 20,
  })
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiHomeTipToUserItem(r)),
  }
}

/** @param {string | number} id */
export async function loadUserHomeTipDetail(id) {
  const row = await fetchUserHomeTipById(Number(id))
  return mapApiHomeTipToUserDetail(row)
}
