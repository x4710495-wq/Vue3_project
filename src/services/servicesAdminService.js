import {
  createService,
  deleteServiceById,
  fetchAdminServicesPage,
  patchServiceStatus,
  updateService,
} from '@/api/service'
import { loadAllCategoriesForSelect } from '@/services/categoriesAdminService'
import {
  mapAdminServiceToApiBody,
  mapApiServiceToAdmin,
  shelfStatusToApi,
} from '@/utils/serviceMapper'
import { catalogVersion } from '@/data/adminServicesStore'

function bump() {
  catalogVersion.value += 1
}

/**
 * @param {{
 *   categoryId?: number | ''
 *   name?: string
 *   status?: '' | 'on_shelf' | 'off_shelf'
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminServicesPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.categoryId) params.categoryId = Number(query.categoryId)
  if (query.name) params.name = query.name
  if (query.status === 'on_shelf') params.status = 1
  if (query.status === 'off_shelf') params.status = 0

  const data = await fetchAdminServicesPage(params)
  bump()
  return {
    total: data.total,
    rows: data.rows.map(mapApiServiceToAdmin),
  }
}

/** @returns {Promise<{ id: number, name: string }[]>} */
export async function loadCategoryOptionsForAdmin() {
  const list = await loadAllCategoriesForSelect()
  return list.map((c) => ({ id: Number(c.id), name: c.name }))
}

/**
 * @param {{
 *   categoryId: number
 *   title: string
 *   desc: string
 *   detail: string
 *   cover: string
 *   images?: string[]
 *   price: number
 *   unit: string
 *   status: 'on_shelf' | 'off_shelf'
 * }} payload
 */
export async function createServiceFromAdmin(payload) {
  const body = mapAdminServiceToApiBody({
    ...payload,
    categoryId: payload.categoryId,
    title: payload.title,
    desc: payload.desc,
    detail: payload.detail,
    cover: payload.cover,
    images: payload.images,
    price: payload.price,
    unit: payload.unit,
    status: payload.status,
  })
  await createService(body)
  bump()
}

/**
 * @param {string} id
 * @param {{
 *   categoryId: number
 *   title: string
 *   desc: string
 *   detail: string
 *   cover: string
 *   images?: string[]
 *   price: number
 *   unit: string
 *   status: 'on_shelf' | 'off_shelf'
 * }} payload
 */
export async function saveServiceFromAdmin(id, payload) {
  const body = {
    id: Number(id),
    ...mapAdminServiceToApiBody({
      ...payload,
      categoryId: payload.categoryId,
      title: payload.title,
      desc: payload.desc,
      detail: payload.detail,
      cover: payload.cover,
      images: payload.images,
      price: payload.price,
      unit: payload.unit,
      status: payload.status,
    }),
  }
  await updateService(body)
  bump()
}

/** @param {string[]} ids */
export async function removeServices(ids) {
  for (const id of ids) {
    await deleteServiceById(Number(id))
  }
  bump()
}

/**
 * @param {string} id
 * @param {'on_shelf' | 'off_shelf'} status
 */
export async function setServiceShelfStatus(id, status) {
  await patchServiceStatus(Number(id), shelfStatusToApi(status))
  bump()
}
