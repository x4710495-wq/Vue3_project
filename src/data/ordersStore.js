/**
 * 订单与分配（用户订单 /user/orders；管理端与服务者端 /admin|server/assignments）
 */
export {
  formatDateTime,
  ordersVersion,
  orderStatusOptions,
  adminOrderStatusOptions,
  staffOrderStatusOptions,
  statusLabel,
  statusTagType,
} from '@/data/platformOrdersStore'

export { assignmentStatusOptions } from '@/utils/assignmentMapper'

export {
  loadUserOrdersPage,
  loadUserOrderDetail,
  submitUserOrder,
  cancelUserOrderById,
} from '@/services/ordersUserService'

export { ensureUserSession, refreshCurrentUser } from '@/services/authUser'

export {
  loadAdminOrdersPage,
  loadAdminOrderDetail,
  assignOrderToServer,
} from '@/services/ordersAdminService'

export {
  loadAdminAssignmentsPage,
  loadAdminAssignmentDetail,
  assignServerToAssignment,
  cancelAssignmentServer,
} from '@/services/assignmentsAdminService'

export { loadStaffOrdersPage, completeStaffOrder } from '@/services/ordersStaffService'

export {
  loadStaffAssignmentsPage,
  completeStaffAssignment,
  updateStaffAssignmentTimes,
} from '@/services/assignmentsStaffService'
