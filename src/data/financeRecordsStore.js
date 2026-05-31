import { shallowRef } from 'vue'

/** 财务相关版本号（充值等模块使用 rechargesVersion / withdrawsVersion） */
export const financeVersion = shallowRef(0)

export {
  rechargeMethodOptions,
  rechargeStatusOptions,
  rechargeMethodLabel,
  rechargeStatusLabel,
  rechargeStatusTagType,
} from '@/data/rechargesStore'

export {
  withdrawStatusOptions,
  withdrawStatusLabel,
  withdrawStatusTagType,
} from '@/data/withdrawsStore'
