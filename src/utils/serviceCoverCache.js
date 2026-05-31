import { fetchServicesPage } from '@/api/service'
import { resolveMediaUrl } from '@/utils/media'

/** @type {Map<string, string> | null} */
let coverByServiceName = null
/** @type {Promise<Map<string, string>> | null} */
let loadPromise = null

async function loadCoverMap() {
  const map = new Map()
  let page = 1
  const pageSize = 100
  let total = 0
  do {
    const data = await fetchServicesPage({ page, pageSize })
    total = data.total ?? 0
    for (const row of data.rows || []) {
      const name = row.name?.trim()
      if (!name || map.has(name)) continue
      const cover = resolveMediaUrl(row.coverImage || row.images?.[0] || '')
      if (cover) map.set(name, cover)
    }
    page += 1
  } while ((page - 1) * pageSize < total)
  return map
}

/** @returns {Promise<Map<string, string>>} */
export async function getServiceCoverByNameMap() {
  if (coverByServiceName) return coverByServiceName
  if (!loadPromise) {
    loadPromise = loadCoverMap()
      .then((map) => {
        coverByServiceName = map
        return map
      })
      .finally(() => {
        loadPromise = null
      })
  }
  return loadPromise
}

/** @param {{ serviceName?: string, coverImage?: string }[]} rows */
export async function attachServiceCoversToOrders(rows) {
  const map = await getServiceCoverByNameMap()
  return rows.map((row) => {
    if (row.coverImage) return row
    const name = row.serviceName?.trim()
    const cover = name ? map.get(name) || '' : ''
    return cover ? { ...row, coverImage: cover } : row
  })
}

export function clearServiceCoverCache() {
  coverByServiceName = null
}
