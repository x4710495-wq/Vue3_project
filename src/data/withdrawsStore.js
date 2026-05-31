/**
 * 提现记录（/server/withdraws、/admin/withdraws）
 */
export { withdrawsVersion } from '@/data/withdrawsVersion'

export {
  withdrawStatusOptions,
  withdrawStatusLabel,
  withdrawStatusTagType,
} from '@/utils/withdrawMapper'

export { loadStaffWithdrawsPage, submitStaffWithdraw } from '@/services/withdrawsStaffService'

export {
  loadAdminWithdrawsPage,
  auditWithdrawByAdmin,
  confirmWithdrawPayment,
} from '@/services/withdrawsAdminService'
