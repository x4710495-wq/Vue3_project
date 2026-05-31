<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import OrderPageSections from '@/components/orders/OrderPageSections.vue'
import { cancelUserOrderById, loadUserOrderDetail } from '@/data/ordersStore'
import { isApiError } from '@/api/http'
import { getOrderReview } from '@/data/orderReviewsStore'

const route = useRoute()
const router = useRouter()

const orderId = computed(() => (typeof route.params.id === 'string' ? route.params.id : ''))
const order = ref(null)
const loading = ref(false)
const loadError = ref('')
const review = ref(null)

const showSuccess = ref(route.query.submitted === '1')

const canCancel = computed(() => {
  const o = order.value
  if (!o) return false
  return o.apiStatus === 0 || o.apiStatus === 1 || o.status === 'pending_payment' || o.status === 'pending_service' || o.status === 'pending_assign'
})

async function fetchOrder() {
  const id = orderId.value
  if (!id) {
    order.value = null
    return
  }
  loading.value = true
  loadError.value = ''
  try {
    order.value = await loadUserOrderDetail(id)
    review.value = getOrderReview(id)
  } catch (e) {
    order.value = null
    loadError.value = isApiError(e) ? e.message : '加载订单详情失败'
  } finally {
    loading.value = false
  }
}

watch(orderId, () => fetchOrder(), { immediate: true })

watch(
  () => route.query.submitted,
  (v) => {
    showSuccess.value = v === '1'
  },
)

function goBack() {
  router.push({ name: 'orders' })
}

async function onCancelOrder() {
  if (!order.value) return
  try {
    const { value } = await ElMessageBox.prompt('可选：填写取消原因', '取消订单', {
      confirmButtonText: '确定取消',
      cancelButtonText: '返回',
      inputPlaceholder: '取消原因',
    })
    await cancelUserOrderById(order.value.id, value?.trim() || '')
    ElMessage.success('订单已取消')
    await fetchOrder()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

</script>

<template>
  <div v-if="loading && !order" v-loading="true" class="order-detail-page order-detail-page--loading" />
  <div v-else-if="order" class="order-detail-page">
    <div class="order-detail-page__inner">
      <div class="order-detail-page__head">
        <h1 class="order-detail-page__title">订单详情</h1>
        <div class="order-detail-page__actions">
          <el-button v-if="canCancel" type="danger" plain @click="onCancelOrder">取消订单</el-button>
          <el-button @click="goBack">返回</el-button>
        </div>
      </div>

      <el-card shadow="never" class="order-detail-page__card">
        <el-alert
          v-if="showSuccess"
          title="评价成功"
          type="success"
          show-icon
          :closable="true"
          class="order-detail-page__alert"
          @close="showSuccess = false"
        />

        <OrderPageSections :order="order" />

        <template v-if="order.providerName">
          <h3 class="order-detail-page__section-title">服务者信息</h3>
          <p class="order-detail-page__provider">
            {{ order.providerName }}
            <span v-if="order.serverPhone"> · {{ order.serverPhone }}</span>
          </p>
        </template>

        <template v-if="review">
          <h3 class="order-detail-page__section-title">服务评价</h3>
          <div class="order-detail-page__review">
            <div class="order-detail-page__review-head">
              <el-rate
                :model-value="review.rating"
                disabled
                show-score
                allow-half
                text-color="#ff9900"
              />
              <span class="order-detail-page__review-time">{{ review.createdAt }}</span>
            </div>
            <p v-if="review.content" class="order-detail-page__review-text">{{ review.content }}</p>
            <div v-if="review.images?.length" class="order-detail-page__review-imgs">
              <el-image
                v-for="(img, i) in review.images"
                :key="i"
                :src="img"
                :preview-src-list="review.images"
                fit="cover"
                class="order-detail-page__review-img"
              />
            </div>
          </div>
        </template>
      </el-card>
    </div>
  </div>

  <el-result
    v-else
    icon="warning"
    title="未找到订单"
    :sub-title="loadError || '请返回订单列表重试'"
  >
    <template #extra>
      <el-button type="primary" @click="goBack">返回订单列表</el-button>
    </template>
  </el-result>
</template>

<style scoped>
.order-detail-page {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 48px;
}

.order-detail-page--loading {
  min-height: 320px;
}

.order-detail-page__inner {
  max-width: 900px;
  margin: 0 auto;
}

.order-detail-page__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.order-detail-page__actions {
  display: flex;
  gap: 10px;
}

.order-detail-page__title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  color: #303133;
}

.order-detail-page__card {
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.order-detail-page__card :deep(.el-card__body) {
  padding: 24px;
}

.order-detail-page__alert {
  margin-bottom: 20px;
}

.order-detail-page__section-title {
  margin: 24px 0 12px;
  font-size: 1rem;
  font-weight: 600;
  color: #303133;
}

.order-detail-page__provider {
  margin: 0;
  color: #606266;
}

.order-detail-page__review {
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.order-detail-page__review-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.order-detail-page__review-time {
  font-size: 0.85rem;
  color: #909399;
}

.order-detail-page__review-text {
  margin: 0;
  line-height: 1.7;
  color: #606266;
}

.order-detail-page__review-imgs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.order-detail-page__review-img {
  width: 72px;
  height: 72px;
  border-radius: 6px;
}
</style>
