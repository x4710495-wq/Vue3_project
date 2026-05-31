/**
 * 充值记录（/user/recharges、/admin/recharges）
 */
export { rechargesVersion } from '@/data/rechargesVersion'

export {
  rechargeMethodOptions,
  rechargeStatusOptions,
  rechargeMethodLabel,
  rechargeStatusLabel,
  rechargeStatusTagType,
} from '@/utils/rechargeMapper'

export {
  loadUserRechargesPage,
  submitUserRecharge,
  confirmUserRechargePaid,
} from '@/services/rechargesUserService'

export { loadAdminRechargesPage, confirmRechargeByAdmin } from '@/services/rechargesAdminService'
