import { shallowRef } from 'vue'

const STORAGE_KEY = 'hk_service_categories'

/** 分类变更后递增，供用户端列表刷新 */
export const categoryVersion = shallowRef(0)

/**
 * @typedef {{
 *   id: string
 *   slug: string
 *   name: string
 *   icon: string
 *   description: string
 *   sortOrder: number
 *   status: 'enabled' | 'disabled'
 * }} ServiceCategory
 */

/** @returns {ServiceCategory[]} */
function defaultCategories() {
  return [
    {
      id: '190010000000000001',
      slug: 'deep-cleaning',
      name: '深度清洁',
      icon: 'https://picsum.photos/seed/cat-deep/64/64',
      description: '专业深度清洁服务，包括全屋清洁、厨房清洁、卫生间清洁等',
      sortOrder: 1,
      status: 'enabled',
    },
    {
      id: '190010000000000002',
      slug: 'daily-cleaning',
      name: '日常保洁',
      icon: 'https://picsum.photos/seed/cat-daily/64/64',
      description: '日常家庭保洁服务，保持家居环境整洁',
      sortOrder: 2,
      status: 'enabled',
    },
    {
      id: '190010000000000003',
      slug: 'appliance-repair',
      name: '家电维修',
      icon: 'https://picsum.photos/seed/cat-appliance/64/64',
      description: '各类家电维修保养服务',
      sortOrder: 3,
      status: 'enabled',
    },
  ]
}

function bump() {
  categoryVersion.value += 1
}

/** @returns {ServiceCategory[]} */
export function getServiceCategories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultCategories()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : defaultCategories()
  } catch {
    return defaultCategories()
  }
}

/** @returns {ServiceCategory[]} */
export function getEnabledServiceCategories() {
  return getServiceCategories()
    .filter((c) => c.status === 'enabled')
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

/** @param {ServiceCategory[]} list */
function writeCategories(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  bump()
}

export function genCategoryId() {
  return `19${Date.now()}${Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')}`
}

/** @param {string} name */
export function slugifyCategory(name) {
  const base = (name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u4e00-\u9fa5-]/g, '')
  return base || `cat-${Date.now()}`
}

/**
 * @param {Omit<ServiceCategory, 'id'> & { id?: string }}
 */
export function addServiceCategory(payload) {
  const list = getServiceCategories()
  const slug = payload.slug || slugifyCategory(payload.name)
  if (list.some((c) => c.slug === slug)) {
    return { ok: false, message: '分类标识已存在，请修改名称' }
  }
  const rec = {
    id: payload.id || genCategoryId(),
    slug,
    name: payload.name.trim(),
    icon: payload.icon || '',
    description: payload.description?.trim() ?? '',
    sortOrder: Number(payload.sortOrder) || 1,
    status: payload.status === 'disabled' ? 'disabled' : 'enabled',
  }
  list.push(rec)
  writeCategories(list)
  return { ok: true, data: rec }
}

/**
 * @param {string} id
 * @param {Partial<ServiceCategory>} patch
 */
export function updateServiceCategory(id, patch) {
  const list = getServiceCategories()
  const idx = list.findIndex((c) => c.id === id)
  if (idx < 0) return { ok: false, message: '分类不存在' }
  const nextSlug = patch.slug ?? list[idx].slug
  if (list.some((c) => c.id !== id && c.slug === nextSlug)) {
    return { ok: false, message: '分类标识已存在' }
  }
  list[idx] = {
    ...list[idx],
    ...patch,
    name: patch.name !== undefined ? patch.name.trim() : list[idx].name,
    description:
      patch.description !== undefined ? patch.description.trim() : list[idx].description,
    sortOrder:
      patch.sortOrder !== undefined ? Number(patch.sortOrder) : list[idx].sortOrder,
  }
  writeCategories(list)
  return { ok: true, data: list[idx] }
}

/** @param {string[]} ids */
export function deleteServiceCategories(ids) {
  const set = new Set(ids)
  const list = getServiceCategories().filter((c) => !set.has(c.id))
  if (list.length === getServiceCategories().length) {
    return { ok: false, message: '未找到要删除的分类' }
  }
  writeCategories(list)
  return { ok: true }
}

export const categoryStatusOptions = [
  { label: '启用', value: 'enabled' },
  { label: '停用', value: 'disabled' },
]

export function categoryStatusLabel(status) {
  return status === 'enabled' ? '启用' : '停用'
}
