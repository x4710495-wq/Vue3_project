import { fetchServiceById, fetchServicesPage } from '@/api/service'
import { fetchAllCategories } from '@/api/category'
import { mapApiCategoryToRow } from '@/utils/categoryMapper'
import { mapApiServiceToAdmin } from '@/utils/serviceMapper'
import { categoryVersion } from '@/data/serviceCategoriesStore'
import { catalogVersion } from '@/data/adminServicesStore'
import { shallowRef } from 'vue'

export const userCatalogLoading = shallowRef(false)

/** @type {import('@/data/adminServicesStore').AdminServiceItem | null} */
let cachedDetail = null
/** @type {string} */
let cachedDetailId = ''

function bump() {
  catalogVersion.value += 1
}

/**
 * @param {{
 *   categoryId?: number | ''
 *   name?: string
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadUserServicesPage(query) {
  userCatalogLoading.value = true
  try {
    const params = {
      page: query.page,
      pageSize: query.pageSize,
    }
    if (query.categoryId) params.categoryId = Number(query.categoryId)
    if (query.name) params.name = query.name

    const data = await fetchServicesPage(params)
    bump()
    return {
      total: data.total,
      rows: data.rows.map(mapApiServiceToAdmin),
    }
  } finally {
    userCatalogLoading.value = false
  }
}

/** @param {string | number} id */
export async function loadServiceDetail(id) {
  const sid = String(id)
  const data = await fetchServiceById(Number(id))
  const item = mapApiServiceToAdmin(data)
  cachedDetailId = sid
  cachedDetail = item
  bump()
  return item
}

/** @param {string} id */
export function getCachedServiceDetail(id) {
  if (cachedDetailId === String(id) && cachedDetail) return cachedDetail
  return null
}

/** @returns {Promise<{ id: number, name: string, icon: string }[]>} */
export async function loadEnabledCategories() {
  const list = await fetchAllCategories()
  categoryVersion.value += 1
  return list
    .filter((c) => c.status === 1)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((c) => {
      const row = mapApiCategoryToRow(c)
      return { id: Number(row.id), name: row.name, icon: row.icon }
    })
}
