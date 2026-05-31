import {
  createAdminBanner,
  deleteAdminBanner,
  fetchAdminBannersPage,
  patchAdminBannerStatus,
  updateAdminBanner,
} from '@/api/banner'
import { bannerFilterToApiStatus, mapApiBannerToAdminRow } from '@/utils/bannerMapper'
import { bannersVersion } from '@/data/bannersVersion'

function bump() {
  bannersVersion.value += 1
}

/**
 * @param {{
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminBannersPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  const apiStatus = bannerFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchAdminBannersPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiBannerToAdminRow(r)),
  }
}

/**
 * @param {{ imageUrl: string, sortOrder?: number, status?: number }} payload
 */
export async function createBannerByAdmin(payload) {
  await createAdminBanner({
    imageUrl: payload.imageUrl?.trim() || '',
    sortOrder: payload.sortOrder ?? 0,
    status: payload.status ?? 1,
  })
  bump()
}

/**
 * @param {string | number} id
 * @param {{ imageUrl?: string, sortOrder?: number, status?: number }} payload
 */
export async function updateBannerByAdmin(id, payload) {
  const body = { id: Number(id) }
  if (payload.imageUrl) body.imageUrl = payload.imageUrl.trim()
  if (payload.sortOrder !== undefined) body.sortOrder = payload.sortOrder
  if (payload.status !== undefined) body.status = payload.status
  await updateAdminBanner(body)
  bump()
}

/**
 * @param {string | number} id
 * @param {number} status
 */
export async function setBannerStatusByAdmin(id, status) {
  await patchAdminBannerStatus(Number(id), { status })
  bump()
}

/** @param {string | number} id */
export async function deleteBannerByAdmin(id) {
  await deleteAdminBanner(Number(id))
  bump()
}

/**
 * @param {(string | number)[]} ids
 */
export async function deleteBannersByAdmin(ids) {
  await Promise.all(ids.map((id) => deleteAdminBanner(Number(id))))
  bump()
}
