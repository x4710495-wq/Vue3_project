import {
  createCategory,
  deleteCategoryById,
  fetchAllCategories,
  fetchCategoriesPage,
  patchCategoryStatus,
  updateCategory,
} from '@/api/category'
import {
  categoryStatusToApi,
  mapApiCategoryToRow,
  mapRowToApiCategoryBody,
} from '@/utils/categoryMapper'
import { categoryVersion } from '@/data/serviceCategoriesStore'

function bump() {
  categoryVersion.value += 1
}

/**
 * @param {{
 *   name?: string
 *   status?: '' | 'enabled' | 'disabled'
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadCategoriesPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.name) params.name = query.name
  if (query.status === 'enabled') params.status = 1
  if (query.status === 'disabled') params.status = 0

  const data = await fetchCategoriesPage(params)
  bump()
  return {
    total: data.total,
    rows: data.rows.map(mapApiCategoryToRow),
  }
}

/** @returns {Promise<import('@/data/serviceCategoriesStore').ServiceCategory[]>} */
export async function loadAllCategoriesForSelect() {
  const list = await fetchAllCategories()
  bump()
  return list
    .filter((c) => c.status === 1)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map(mapApiCategoryToRow)
}

/**
 * @param {{
 *   name: string
 *   icon: string
 *   sortOrder: number
 *   status: 'enabled' | 'disabled'
 * }} payload
 */
export async function createCategoryFromAdmin(payload) {
  await createCategory(mapRowToApiCategoryBody(payload))
  bump()
}

/**
 * @param {string} id
 * @param {{
 *   name: string
 *   icon: string
 *   sortOrder: number
 *   status: 'enabled' | 'disabled'
 * }} payload
 */
export async function saveCategoryFromAdmin(id, payload) {
  await updateCategory({
    id: Number(id),
    ...mapRowToApiCategoryBody(payload),
  })
  bump()
}

/** @param {string[]} ids */
export async function removeCategories(ids) {
  for (const id of ids) {
    await deleteCategoryById(Number(id))
  }
  bump()
}

/**
 * @param {string} id
 * @param {'enabled' | 'disabled'} status
 */
export async function setCategoryDisplayStatus(id, status) {
  await patchCategoryStatus(Number(id), categoryStatusToApi(status))
  bump()
}
