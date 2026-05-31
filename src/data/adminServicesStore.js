import { shallowRef } from 'vue'

const STORAGE_KEY = 'hk_admin_services'

export const catalogVersion = shallowRef(0)

/** @typedef {'on_shelf' | 'off_shelf'} ServiceShelfStatus */

/**
 * @typedef {{
 *   adminId: string
 *   id: string
 *   category: string
 *   title: string
 *   desc: string
 *   detail: string
 *   cover: string
 *   seed: string
 *   price: number
 *   unit: string
 *   status: ServiceShelfStatus
 *   views: number
 *   comments: number
 *   favorites: number
 *   sales: number
 *   reviews: { id: string; user: string; rating: number; content: string; date: string }[]
 * }} AdminServiceItem
 */

/** @type {AdminServiceItem[]} */
const SEED_CATALOG = [
  {
    adminId: '190040000000000006',
    id: 'wm',
    category: 'appliance-repair',
    title: '洗衣机维修',
    desc: '专业洗衣机维修服务',
    detail:
      '提供洗衣机检测、拆洗、更换配件与调试等服务，覆盖常见品牌与机型，上门检修，明码标价。',
    cover: '',
    seed: 'svc-wm',
    price: 150,
    unit: '次',
    status: 'on_shelf',
    views: 256,
    comments: 12,
    favorites: 42,
    sales: 36,
    reviews: [
      {
        id: 'r-wm-1',
        user: '李女士',
        rating: 5,
        content: '师傅上门很快，洗衣机异响问题一次就修好了。',
        date: '2025-11-18',
      },
    ],
  },
  {
    adminId: '190040000000000005',
    id: 'ac',
    category: 'appliance-repair',
    title: '空调维修',
    desc: '专业空调检测与维修',
    detail: '提供空调维修、清洗、加氟等服务，确保空调正常运行。',
    cover: '',
    seed: 'svc-ac',
    price: 180,
    unit: '次',
    status: 'on_shelf',
    views: 145,
    comments: 18,
    favorites: 28,
    sales: 1,
    reviews: [
      {
        id: 'r-ac-1',
        user: '王先生',
        rating: 5,
        content: '夏天空调不制冷，当天就上门处理好了，很满意。',
        date: '2025-12-02',
      },
    ],
  },
  {
    adminId: '190040000000000004',
    id: 'glass',
    category: 'deep-cleaning',
    title: '玻璃清洁',
    desc: '家庭门窗玻璃深度清洁',
    detail:
      '内外玻璃擦拭、除胶除渍、安全绳高空作业（视现场条件），使用环保清洁剂，不留水痕。',
    cover: '',
    seed: 'svc-glass',
    price: 120,
    unit: '次',
    status: 'on_shelf',
    views: 189,
    comments: 7,
    favorites: 15,
    sales: 22,
    reviews: [],
  },
  {
    adminId: '190040000000000003',
    id: 'daily',
    category: 'daily-cleaning',
    title: '日常保洁服务',
    desc: '居家除尘、拖地、台面整理',
    detail:
      '按次或按面积计费，含地面除尘拖地、家具表面擦拭、垃圾清理等，可按需增加厨房或卫生间加强项。',
    cover: '',
    seed: 'svc-daily',
    price: 150,
    unit: '次',
    status: 'on_shelf',
    views: 512,
    comments: 28,
    favorites: 88,
    sales: 120,
    reviews: [
      {
        id: 'r-d-1',
        user: '陈先生',
        rating: 4,
        content: '阿姨很细致，家里整洁多了，下次还约。',
        date: '2025-10-08',
      },
    ],
  },
  {
    adminId: '190040000000000002',
    id: 'kitchen-deep',
    category: 'deep-cleaning',
    title: '厨房深度清洁',
    desc: '油烟油污清洁与消杀',
    detail:
      '油烟机灶台拆洗、橱柜表面去油、水槽消毒、地面除垢，使用食品级安全药剂，清洁后无刺鼻气味。',
    cover: '',
    seed: 'svc-kitchen',
    price: 220,
    unit: '次',
    status: 'on_shelf',
    views: 167,
    comments: 9,
    favorites: 33,
    sales: 19,
    reviews: [],
  },
  {
    adminId: '190040000000000001',
    id: 'whole',
    category: 'deep-cleaning',
    title: '全屋深度清洁',
    desc: '客厅卧室厨房卫生间全覆盖',
    detail:
      '多人数团队作业，分区清洁与验收，含卧室除尘除螨、客厅家具保养、厨卫深度清洁等，适合搬家前后或长期未大扫除的家庭。',
    cover: '',
    seed: 'svc-whole',
    price: 399,
    unit: '次',
    status: 'on_shelf',
    views: 423,
    comments: 31,
    favorites: 102,
    sales: 45,
    reviews: [
      {
        id: 'r-wh-1',
        user: '赵女士',
        rating: 5,
        content: '搬家前约的全屋深度清洁，四个师傅做了一整天，非常干净。',
        date: '2025-09-20',
      },
    ],
  },
]

function withDefaultCovers(list) {
  return list.map((s) => ({
    ...s,
    cover: s.cover || `https://picsum.photos/seed/${s.seed}/120/120`,
  }))
}

function bump() {
  catalogVersion.value += 1
}

/** @returns {AdminServiceItem[]} */
export function getAdminServices() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return withDefaultCovers(SEED_CATALOG.map((s) => ({ ...s })))
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length
      ? withDefaultCovers(parsed)
      : withDefaultCovers(SEED_CATALOG.map((s) => ({ ...s })))
  } catch {
    return withDefaultCovers(SEED_CATALOG.map((s) => ({ ...s })))
  }
}

/** @param {AdminServiceItem[]} list */
function writeServices(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  bump()
}

/** 用户端：仅上架服务 */
export function getUserServicesCatalog() {
  return getAdminServices().filter((s) => s.status === 'on_shelf')
}

/** @param {string} id */
export function getServiceById(id) {
  if (!id) return null
  return getUserServicesCatalog().find((s) => s.id === id) ?? null
}

/** @param {string} adminId */
export function getAdminServiceByAdminId(adminId) {
  return getAdminServices().find((s) => s.adminId === adminId) ?? null
}

export function genAdminServiceId() {
  return `19004${Date.now()}${Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, '0')}`
}

export function genServiceSlug(title) {
  const t = (title || '').trim()
  if (!t) return `svc-${Date.now()}`
  const ascii = t
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
  return ascii || `svc-${Date.now()}`
}

export const serviceShelfOptions = [
  { label: '上架', value: 'on_shelf' },
  { label: '下架', value: 'off_shelf' },
]

export function serviceShelfLabel(status) {
  return status === 'on_shelf' ? '上架' : '下架'
}

export function serviceCoverUrl(item) {
  if (item.cover) return item.cover
  if (item.seed) return `https://picsum.photos/seed/${item.seed}/120/120`
  return ''
}

/**
 * @param {Omit<AdminServiceItem, 'adminId' | 'views' | 'comments' | 'favorites' | 'sales' | 'reviews'> & {
 *   adminId?: string
 *   views?: number
 *   comments?: number
 *   favorites?: number
 *   sales?: number
 *   reviews?: AdminServiceItem['reviews']
 * }}
 */
export function addAdminService(payload) {
  const list = getAdminServices()
  const id = payload.id || genServiceSlug(payload.title)
  if (list.some((s) => s.id === id)) {
    return { ok: false, message: '服务标识已存在，请修改服务名称' }
  }
  const rec = {
    adminId: payload.adminId || genAdminServiceId(),
    id,
    category: payload.category,
    title: payload.title.trim(),
    desc: payload.desc?.trim() ?? '',
    detail: payload.detail?.trim() ?? '',
    cover: payload.cover || '',
    seed: payload.seed || `svc-${id}`,
    price: Number(payload.price) || 0,
    unit: (payload.unit || '次').trim(),
    status: payload.status === 'off_shelf' ? 'off_shelf' : 'on_shelf',
    views: payload.views ?? 0,
    comments: payload.comments ?? 0,
    favorites: payload.favorites ?? 0,
    sales: payload.sales ?? 0,
    reviews: payload.reviews ?? [],
  }
  list.unshift(rec)
  writeServices(list)
  return { ok: true, data: rec }
}

/**
 * @param {string} adminId
 * @param {Partial<AdminServiceItem>} patch
 */
export function updateAdminService(adminId, patch) {
  const list = getAdminServices()
  const idx = list.findIndex((s) => s.adminId === adminId)
  if (idx < 0) return { ok: false, message: '服务不存在' }
  const nextId = patch.id ?? list[idx].id
  if (list.some((s) => s.adminId !== adminId && s.id === nextId)) {
    return { ok: false, message: '服务标识已存在' }
  }
  list[idx] = {
    ...list[idx],
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : list[idx].title,
    desc: patch.desc !== undefined ? patch.desc.trim() : list[idx].desc,
    detail: patch.detail !== undefined ? patch.detail.trim() : list[idx].detail,
    price: patch.price !== undefined ? Number(patch.price) : list[idx].price,
    unit: patch.unit !== undefined ? patch.unit.trim() : list[idx].unit,
  }
  writeServices(list)
  return { ok: true, data: list[idx] }
}

/** @param {string[]} adminIds */
export function deleteAdminServices(adminIds) {
  const set = new Set(adminIds)
  const list = getAdminServices().filter((s) => !set.has(s.adminId))
  if (list.length === getAdminServices().length) {
    return { ok: false, message: '未找到要删除的服务' }
  }
  writeServices(list)
  return { ok: true }
}
