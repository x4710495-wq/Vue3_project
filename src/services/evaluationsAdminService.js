import {
  deleteAdminEvaluation,
  fetchAdminEvaluationsPage,
  patchAdminEvaluationStatus,
} from '@/api/evaluation'
import {
  evaluationFilterToApiStatus,
  mapApiEvaluationToAdminRow,
} from '@/utils/evaluationMapper'
import { evaluationsVersion } from '@/data/evaluationsVersion'

function bump() {
  evaluationsVersion.value += 1
}

/**
 * @param {{
 *   serviceName?: string
 *   userName?: string
 *   serverName?: string
 *   status?: string | number | ''
 *   startTime?: string
 *   endTime?: string
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminEvaluationsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.serviceName) params.serviceName = query.serviceName
  if (query.userName) params.userName = query.userName
  if (query.serverName) params.serverName = query.serverName
  const apiStatus = evaluationFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus
  if (query.startTime) params.startTime = query.startTime
  if (query.endTime) params.endTime = query.endTime

  const data = await fetchAdminEvaluationsPage(params)
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiEvaluationToAdminRow(r)),
  }
}

/**
 * @param {string | number} id
 * @param {number} status 1 显示 0 隐藏
 */
export async function setEvaluationStatusByAdmin(id, status) {
  await patchAdminEvaluationStatus(Number(id), { status })
  bump()
}

/** @param {string | number} id */
export async function deleteEvaluationByAdmin(id) {
  await deleteAdminEvaluation(Number(id))
  bump()
}

/**
 * @param {(string | number)[]} ids
 */
export async function deleteEvaluationsByAdmin(ids) {
  await Promise.all(ids.map((id) => deleteAdminEvaluation(Number(id))))
  bump()
}
