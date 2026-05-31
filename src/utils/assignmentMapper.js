/**
 * @typedef {import('@/api/orderAssignment').ApiAssignment} ApiAssignment
 */

import { formatApiDateTime } from '@/utils/orderMapper'

/**
 * 分配记录状态：0 待付款，1 待分配（可指派/服务中），2 已完成
 * @param {number} apiStatus
 */
export function assignmentApiStatusToUi(apiStatus) {
  if (apiStatus === 0) return 'pending_payment'
  if (apiStatus === 2) return 'completed'
  return 'pending_assign'
}

/**
 * @param {ApiAssignment} row
 */
export function mapApiAssignmentToPlatform(row) {
  const id = String(row.id)
  const hasServer = !!(row.serverId != null || (row.serverName && String(row.serverName).trim()))

  return {
    adminId: id,
    id,
    assignmentId: id,
    orderId: row.orderId != null ? String(row.orderId) : '',
    orderNo: row.orderNo || '',
    userName: row.userName || row.contactName || '',
    userId: row.userId,
    serviceName: row.serviceName || '',
    servicePrice: row.servicePrice,
    quantity: row.quantity ?? 1,
    totalAmount: row.totalAmount,
    contactName: row.contactName || row.userName || '',
    contactPhone: row.contactPhone || '',
    address: row.serviceAddress || '',
    serviceAddress: row.serviceAddress || '',
    providerId: row.serverId != null ? String(row.serverId) : '',
    providerName: row.serverName || '',
    serverPhone: row.serverPhone || '',
    appointmentTime: formatApiDateTime(row.appointmentTime),
    serviceStartTime: formatApiDateTime(row.serviceStartTime),
    serviceEndTime: formatApiDateTime(row.serviceEndTime),
    status: assignmentApiStatusToUi(row.status),
    statusText: row.statusText || '',
    apiStatus: row.status,
    assignedByName: row.assignedByName || '',
    assignedAt: formatApiDateTime(row.assignedAt),
    hasServer,
    seed: row.orderId != null ? `order-${row.orderId}` : `assign-${id}`,
  }
}

/** @param {string | number | ''} filterValue */
export function assignmentFilterToApiStatus(filterValue) {
  if (filterValue === '' || filterValue === undefined) return undefined
  const n = Number(filterValue)
  if (!Number.isNaN(n) && n >= 0 && n <= 2) return n
  if (filterValue === 'pending_payment' || filterValue === '0') return 0
  if (filterValue === 'pending_assign' || filterValue === '1') return 1
  if (filterValue === 'completed' || filterValue === '2') return 2
  return undefined
}

export const assignmentStatusOptions = [
  { value: '0', label: '待付款' },
  { value: '1', label: '待分配' },
  { value: '2', label: '已完成' },
]
