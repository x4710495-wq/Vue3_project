import {
  deleteServerById,
  fetchAllServers,
  fetchServerById,
  fetchServersPage,
  patchServerStatus,
  updateServer,
} from '@/api/server'
import { mapApiServerToProvider, providerStatusToApi } from '@/utils/serverMapper'
import { getServerCertExtra, setServerCertReview } from '@/data/serverCertLocal'
import {
  auditCertificationByAdmin,
  loadAdminCertificationsPage,
} from '@/services/certificationsAdminService'
import { providersVersion } from '@/data/serviceProvidersStore'

/**
 * @typedef {import('@/data/serviceProvidersStore').ServiceProviderRecord} ServiceProviderRecord
 * @typedef {'pending' | 'approved' | 'rejected'} ProviderCertStatus
 */

function mergeExtra(row) {
  return mapApiServerToProvider(row, getServerCertExtra(String(row.id)))
}

/**
 * @param {{
 *   realName?: string
 *   phone?: string
 *   email?: string
 *   status?: '' | 'active' | 'inactive'
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadServersPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.realName) params.realName = query.realName
  if (query.phone) params.phone = query.phone
  if (query.email) params.email = query.email
  if (query.status === 'active') params.status = 1
  if (query.status === 'inactive') params.status = 0

  const data = await fetchServersPage(params)
  providersVersion.value += 1
  return {
    total: data.total,
    rows: data.rows.map(mergeExtra),
  }
}

/** @returns {Promise<ServiceProviderRecord[]>} */
export async function loadAllServers() {
  const list = await fetchAllServers()
  providersVersion.value += 1
  return list.map(mergeExtra)
}

/**
 * 指派订单可选服务者：已通过实名认证（管理端认证 status=1）
 * @returns {Promise<{ id: string, name: string, phone: string }[]>}
 */
export async function loadAssignableProviders() {
  const data = await loadAdminCertificationsPage({
    status: 'approved',
    page: 1,
    pageSize: 500,
  })
  const seen = new Set()
  /** @type {{ id: string, name: string, phone: string }[]} */
  const list = []
  for (const row of data.rows) {
    if (row.certStatus !== 'approved') continue
    const id = row.serverId
    if (!id || seen.has(id)) continue
    seen.add(id)
    list.push({
      id,
      name: row.realName || row.providerName || row.username || `服务者${id}`,
      phone: row.phone || '',
    })
  }
  list.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
  return list
}

/** @param {string | number} id */
export async function loadServerById(id) {
  const server = await fetchServerById(Number(id))
  return mergeExtra(server)
}

/**
 * @param {string} id
 * @param {{
 *   nickname?: string
 *   phone?: string
 *   email?: string
 *   rating?: number
 *   status?: 'active' | 'inactive'
 *   certStatus?: ProviderCertStatus
 *   contactAddress?: string
 *   idCardFront?: string
 * }} patch
 */
export async function saveServerFromAdmin(id, patch) {
  const numId = Number(id)
  const body = { id: numId }
  if (patch.nickname !== undefined) body.realName = patch.nickname
  if (patch.phone !== undefined) body.phone = patch.phone
  if (patch.email !== undefined) body.email = patch.email
  if (patch.rating !== undefined) body.rating = patch.rating
  if (patch.contactAddress !== undefined) body.address = patch.contactAddress
  if (patch.idCardFront !== undefined) body.idCardFront = patch.idCardFront
  if (patch.status !== undefined) body.status = providerStatusToApi(patch.status)

  await updateServer(body)

  if (patch.certStatus) {
    setServerCertReview(id, patch.certStatus)
  }

  providersVersion.value += 1
  return loadServerById(id)
}

/** @param {string[]} ids */
export async function removeServers(ids) {
  for (const id of ids) {
    await deleteServerById(Number(id))
  }
  providersVersion.value += 1
}

/**
 * @param {string} id
 * @param {'active' | 'inactive'} status
 */
export async function toggleServerStatus(id, status) {
  await patchServerStatus(Number(id), providerStatusToApi(status))
  providersVersion.value += 1
}

/**
 * @param {{
 *   realName?: string
 *   phone?: string
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminCertRows(query) {
  const data = await loadAdminCertificationsPage(query)
  return data
}

/**
 * @param {string | number} certificationId
 * @param {'approved' | 'rejected'} decision
 * @param {string} [remark]
 */
export async function reviewServerCert(certificationId, decision, remark = '') {
  await auditCertificationByAdmin(certificationId, {
    approved: decision === 'approved',
    auditRemark: remark,
  })
}
