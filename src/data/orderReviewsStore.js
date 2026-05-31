/**
 * @typedef {{
 *   reviewId: string
 *   orderId: string
 *   rating: number
 *   content: string
 *   images: string[]
 *   createdAt: string
 * }} OrderReview
 */

/**
 * 订单评价（兼容旧引用，实际对接 /user/evaluations）
 */
export { evaluationsVersion as reviewsVersion } from '@/data/evaluationsVersion'

export {
  getOrderReview,
  hasOrderReview,
  submitUserEvaluation,
  submitUserEvaluation as saveOrderReview,
} from '@/services/evaluationsUserService'
