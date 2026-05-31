import { resolveMediaUrl } from '@/utils/media'

/**
 * @typedef {import('@/api/category').ApiCategory} ApiCategory
 * @typedef {import('@/data/serviceCategoriesStore').ServiceCategory} ServiceCategory
 */

/**
 * @param {ApiCategory} row
 * @returns {ServiceCategory}
 */
export function mapApiCategoryToRow(row) {
  const id = String(row.id)
  return {
    id,
    slug: id,
    name: row.name || '',
    icon: resolveMediaUrl(row.icon || ''),
    description: '',
    sortOrder: row.sortOrder ?? 0,
    status: row.status === 1 ? 'enabled' : 'disabled',
  }
}

/**
 * @param {Pick<ServiceCategory, 'name' | 'icon' | 'sortOrder' | 'status'>} item
 */
export function mapRowToApiCategoryBody(item) {
  const body = {
    name: item.name.trim(),
    sortOrder: Number(item.sortOrder) || 0,
    status: item.status === 'enabled' ? 1 : 0,
  }
  if (item.icon) body.icon = item.icon
  return body
}

/** @param {'enabled' | 'disabled'} status */
export function categoryStatusToApi(status) {
  return status === 'enabled' ? 1 : 0
}
