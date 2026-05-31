import { createUserEvaluation, fetchServiceEvaluationsPage } from '@/api/evaluation'
import { ensureUserSession } from '@/services/authUser'
import {
  mapApiEvaluationToServiceReview,
  mapEvaluationImages,
} from '@/utils/evaluationMapper'
import { evaluationsVersion } from '@/data/evaluationsVersion'
import { formatApiDateTime } from '@/utils/orderMapper'

const ORDER_EVAL_CACHE_KEY = 'hk_order_evaluation_by_order'

function bump() {
  evaluationsVersion.value += 1
}

/** @returns {Record<string, import('@/data/orderReviewsStore').OrderReview>} */
function readOrderEvalCache() {
  try {
    const raw = sessionStorage.getItem(ORDER_EVAL_CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

/** @param {Record<string, import('@/data/orderReviewsStore').OrderReview>} map */
function writeOrderEvalCache(map) {
  sessionStorage.setItem(ORDER_EVAL_CACHE_KEY, JSON.stringify(map))
  bump()
}

/**
 * @param {string} orderId
 * @returns {import('@/data/orderReviewsStore').OrderReview | null}
 */
export function getOrderReview(orderId) {
  if (!orderId) return null
  return readOrderEvalCache()[orderId] ?? null
}

/** @param {string} orderId */
export function hasOrderReview(orderId) {
  return Boolean(getOrderReview(orderId))
}

/**
 * @param {string} orderId
 * @param {import('@/data/orderReviewsStore').OrderReview} review
 */
export function cacheOrderReview(orderId, review) {
  const map = readOrderEvalCache()
  map[orderId] = review
  writeOrderEvalCache(map)
  return review
}

/**
 * @param {{
 *   orderId: number | string
 *   rating: number
 *   content?: string
 *   images?: string[]
 * }} payload
 */
export async function submitUserEvaluation(payload) {
  await ensureUserSession()
  const orderId = String(payload.orderId)
  // 与服务分类 icon 一致：POST /upload 返回的 data 原样提交
  const imagePaths = (payload.images || [])
    .map((u) => String(u).trim())
    .filter(Boolean)

  const result = await createUserEvaluation({
    orderId: Number(payload.orderId),
    rating: payload.rating,
    content: payload.content,
    images: imagePaths.length ? imagePaths : undefined,
  })

  const review = cacheOrderReview(orderId, {
    reviewId: String(result.evaluationId ?? Date.now()),
    orderId,
    rating: payload.rating,
    content: payload.content || '',
    images: mapEvaluationImages(imagePaths),
    createdAt: formatApiDateTime(new Date().toISOString()),
  })

  return { evaluationId: result.evaluationId, review }
}

/**
 * @param {string | number} serviceId
 * @param {{ page?: number, pageSize?: number }} [query]
 */
export async function loadServiceEvaluationsPage(serviceId, query = {}) {
  const data = await fetchServiceEvaluationsPage(Number(serviceId), {
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 10,
  })
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiEvaluationToServiceReview(r)),
  }
}
