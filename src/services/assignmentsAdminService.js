import {
  assignAdminAssignment,
  cancelAdminAssignment,
  fetchAdminAssignmentById,
  fetchAdminAssignmentsPage,
} from '@/api/orderAssignment'
import { formatApiDateTime } from '@/utils/orderMapper'
import {
  assignmentFilterToApiStatus,
  mapApiAssignmentToPlatform,
} from '@/utils/assignmentMapper'
import { ordersVersion } from '@/data/platformOrdersStore'

function bump() {
  ordersVersion.value += 1
}

/**
 * @param {{
 *   orderNo?: string
 *   userName?: string
 *   serverName?: string
 *   serviceName?: string
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadAdminAssignmentsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  if (query.orderNo) params.orderNo = query.orderNo
  if (query.userName) params.userName = query.userName
  if (query.serverName) params.serverName = query.serverName
  if (query.serviceName) params.serviceName = query.serviceName
  const apiStatus = assignmentFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchAdminAssignmentsPage(params)
  bump()
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiAssignmentToPlatform(r)),
  }
}

/** @param {string | number} assignmentId */
export async function loadAdminAssignmentDetail(assignmentId) {
  const data = await fetchAdminAssignmentById(Number(assignmentId))
  bump()
  return mapApiAssignmentToPlatform(data)
}

/**
 * @param {string | number} assignmentId
 * @param {{ serverId: number | string, appointmentTime?: string }} payload
 */
export async function assignServerToAssignment(assignmentId, payload) {
  const body = { serverId: Number(payload.serverId) }
  if (payload.appointmentTime) {
    body.appointmentTime = formatApiDateTime(payload.appointmentTime)
  }
  await assignAdminAssignment(Number(assignmentId), body)
  bump()
}

/** @param {string | number} assignmentId */
export async function cancelAssignmentServer(assignmentId) {
  await cancelAdminAssignment(Number(assignmentId))
  bump()
}
