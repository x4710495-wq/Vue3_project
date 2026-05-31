import { auditAdminCertification, fetchAdminCertificationsPage } from '@/api/certification'
import {
  certFilterToApiStatus,
  mapApiCertificationToAdminRow,
} from '@/utils/certificationMapper'
import { certificationsVersion } from '@/data/certificationsVersion'
import { providersVersion } from '@/data/serviceProvidersStore'

function bump() {
  certificationsVersion.value += 1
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
export async function loadAdminCertificationsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.realName) params.realName = query.realName
  if (query.phone) params.phone = query.phone
  const apiStatus = certFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchAdminCertificationsPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiCertificationToAdminRow(r)),
  }
}

/**
 * @param {string | number} certificationId
 * @param {{ approved: boolean, auditRemark?: string }} decision
 */
export async function auditCertificationByAdmin(certificationId, decision) {
  await auditAdminCertification(Number(certificationId), {
    status: decision.approved ? 1 : 2,
    auditRemark: decision.auditRemark?.trim() || undefined,
  })
  bump()
}
