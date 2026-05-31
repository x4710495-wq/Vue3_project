import {
  completeServerAssignment,
  fetchServerAssignmentsPage,
  updateServerAssignmentTimes,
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
 *   status?: string | number | ''
 *   page: number
 *   pageSize: number
 * }} query
 */
export async function loadStaffAssignmentsPage(query) {
  const params = {
    page: query.page,
    pageSize: query.pageSize,
  }
  const apiStatus = assignmentFilterToApiStatus(query.status ?? '')
  if (apiStatus !== undefined) params.status = apiStatus

  const data = await fetchServerAssignmentsPage(params)
  bump()
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiAssignmentToPlatform(r)),
  }
}

/**
 * @param {string | number} assignmentId
 * @param {{ serviceEndTime?: string }} [opts]
 */
export async function completeStaffAssignment(assignmentId, opts = {}) {
  const body = {}
  if (opts.serviceEndTime) {
    body.serviceEndTime = formatApiDateTime(opts.serviceEndTime)
  } else {
    body.serviceEndTime = formatApiDateTime(new Date())
  }
  await completeServerAssignment(Number(assignmentId), body)
  bump()
}

/**
 * @param {string | number} assignmentId
 * @param {{ serviceStartTime?: string, serviceEndTime?: string }} times
 */
export async function updateStaffAssignmentTimes(assignmentId, times) {
  const body = {}
  if (times.serviceStartTime) body.serviceStartTime = formatApiDateTime(times.serviceStartTime)
  if (times.serviceEndTime) body.serviceEndTime = formatApiDateTime(times.serviceEndTime)
  await updateServerAssignmentTimes(Number(assignmentId), body)
  bump()
}
