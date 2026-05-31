<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  View as ViewIcon,
  Star,
  StarFilled,
  ShoppingCart,
  Calendar,
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { getCachedServiceDetail, loadServiceDetail } from '@/data/servicesCatalog'
import { serviceCoverUrl } from '@/data/adminServicesStore'
import { checkServiceFavorited, toggleServiceFavorite } from '@/data/favoritesStore'
import { loadServiceEvaluationsPage } from '@/data/evaluationsStore'
import { ensureUserSession } from '@/services/authUser'
import { getAuthUser } from '@/composables/useAuth'

const route = useRoute()
const router = useRouter()

const service = ref(null)
const loading = ref(false)
const loadError = ref('')

const favorited = ref(false)
const reviews = ref([])
const reviewsLoading = ref(false)
const reviewsTotal = ref(0)

async function fetchService(id) {
  if (!id) {
    service.value = null
    return
  }
  const cached = getCachedServiceDetail(id)
  if (cached) service.value = cached

  loading.value = true
  loadError.value = ''
  try {
    service.value = await loadServiceDetail(id)
  } catch (e) {
    if (!cached) service.value = null
    loadError.value = isApiError(e) ? e.message : '加载服务详情失败'
  } finally {
    loading.value = false
  }
}

watch(
  () => (typeof route.params.id === 'string' ? route.params.id : ''),
  (id) => {
    fetchService(id)
  },
  { immediate: true },
)

async function loadReviews(serviceId) {
  if (!serviceId) {
    reviews.value = []
    reviewsTotal.value = 0
    return
  }
  reviewsLoading.value = true
  try {
    const data = await loadServiceEvaluationsPage(serviceId, { page: 1, pageSize: 20 })
    reviews.value = data.rows
    reviewsTotal.value = data.total
  } catch (e) {
    reviews.value = []
    reviewsTotal.value = 0
    if (isApiError(e)) ElMessage.error(e.message)
  } finally {
    reviewsLoading.value = false
  }
}

watch(
  () => service.value,
  async (s) => {
    if (!s) {
      favorited.value = false
      reviews.value = []
      reviewsTotal.value = 0
      return
    }
    loadReviews(s.id)
    if (!getAuthUser()) {
      favorited.value = false
      return
    }
    try {
      await ensureUserSession()
      favorited.value = await checkServiceFavorited(s.id)
    } catch {
      favorited.value = false
    }
  },
)

watch(
  () => service.value?.title,
  (t) => {
    const base = '家政服务平台'
    document.title = t ? `${t} · ${base}` : `服务详情 · ${base}`
  },
  { immediate: true },
)

function heroImage(s) {
  return serviceCoverUrl(s) || `https://picsum.photos/seed/${s.seed}/960/640`
}

function formatPrice(s) {
  return `¥${Number(s.price).toFixed(2)}/${s.unit || '次'}`
}

async function toggleFavorite() {
  if (!service.value) return
  if (!getAuthUser()) {
    ElMessage.warning('请先登录后再收藏')
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  try {
    await ensureUserSession()
    const next = await toggleServiceFavorite(service.value.id)
    favorited.value = next
    ElMessage.success(next ? '已收藏该服务' : '已取消收藏')
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '操作失败')
  }
}

function goBook() {
  if (!service.value) return
  router.push({ name: 'service-booking', params: { id: service.value.id } })
}

</script>

<template>
  <div v-if="loading && !service" v-loading="true" class="detail detail--loading" />
  <div v-else-if="service" class="detail">
    <div class="detail__inner">
      <el-row :gutter="24" class="detail__hero">
        <el-col :xs="24" :md="14">
          <div class="detail__img-wrap">
            <el-image :src="heroImage(service)" fit="cover" class="detail__img" />
          </div>
        </el-col>
        <el-col :xs="24" :md="10">
          <el-card class="detail__summary" shadow="never">
            <h1 class="detail__title">{{ service.title }}</h1>
            <p class="detail__price">{{ formatPrice(service) }}</p>

            <ul class="detail__stats">
              <li>
                <el-icon><ViewIcon /></el-icon>
                <span>浏览次数: {{ service.views }}</span>
              </li>
              <li>
                <el-icon><Star /></el-icon>
                <span>收藏次数: {{ service.favorites }}</span>
              </li>
              <li>
                <el-icon><ShoppingCart /></el-icon>
                <span>销售次数: {{ service.sales }}</span>
              </li>
            </ul>

            <div class="detail__actions">
              <el-button size="large" @click="toggleFavorite">
                <el-icon class="detail__btn-icon">
                  <StarFilled v-if="favorited" />
                  <Star v-else />
                </el-icon>
                {{ favorited ? '已收藏' : '收藏服务' }}
              </el-button>
              <el-button type="primary" size="large" @click="goBook">
                <el-icon class="detail__btn-icon"><Calendar /></el-icon>
                立即预约
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-card class="detail__block" shadow="never">
        <template #header>
          <span class="detail__block-title">服务详情</span>
        </template>
        <p class="detail__detail-text">{{ service.detail }}</p>
      </el-card>

      <el-card class="detail__block" shadow="never">
        <template #header>
          <span class="detail__block-title">服务评价</span>
        </template>

        <div v-loading="reviewsLoading" class="detail__reviews-body">
          <div v-if="reviews.length" class="detail__review-list">
            <div v-for="r in reviews" :key="r.id" class="detail__review-item">
              <div class="detail__review-head">
                <span class="detail__review-user">{{ r.user }}</span>
                <el-rate :model-value="r.rating" disabled />
                <span class="detail__review-date">{{ r.date }}</span>
              </div>
              <p class="detail__review-content">{{ r.content }}</p>
              <div v-if="r.images?.length" class="detail__review-imgs">
                <el-image
                  v-for="(img, i) in r.images"
                  :key="i"
                  :src="img"
                  :preview-src-list="r.images"
                  fit="cover"
                  class="detail__review-img"
                />
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无评价" :image-size="72" />
          <p v-if="reviewsTotal > reviews.length" class="detail__reviews-more">
            共 {{ reviewsTotal }} 条评价，仅展示最近 {{ reviews.length }} 条
          </p>
          <p class="detail__review-hint">完成订单后可在「我的订单」中对服务进行评价。</p>
        </div>
      </el-card>
    </div>
  </div>

  <div v-else class="detail detail--empty">
    <el-result icon="warning" title="未找到该服务" :sub-title="loadError || '请从家政服务列表重新选择。'">
      <template #extra>
        <el-button type="primary" @click="router.push({ name: 'services' })">返回服务列表</el-button>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.detail {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 48px;
}

.detail__inner {
  max-width: 1200px;
  margin: 0 auto;
}

.detail__hero {
  margin-bottom: 24px;
}

.detail__img-wrap {
  border-radius: 12px;
  overflow: hidden;
  background: #e4e7ed;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.detail__img {
  width: 100%;
  height: auto;
  min-height: 280px;
  max-height: 420px;
  display: block;
}

.detail__summary {
  border-radius: 12px;
  border: 1px solid #ebeef5;
  height: 100%;
}

.detail__summary :deep(.el-card__body) {
  padding: 24px;
}

.detail__title {
  margin: 0 0 12px;
  font-size: 1.5rem;
  font-weight: 700;
  color: #303133;
}

.detail__price {
  margin: 0 0 20px;
  font-size: 1.65rem;
  font-weight: 700;
  color: #f56c6c;
}

.detail__stats {
  list-style: none;
  margin: 0 0 24px;
  padding: 0;
  color: #606266;
  font-size: 0.95rem;
}

.detail__stats li {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.detail__stats li:last-child {
  margin-bottom: 0;
}

.detail__actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail__actions .el-button {
  width: 100%;
  justify-content: center;
}

.detail__btn-icon {
  margin-right: 6px;
}

.detail__block {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.detail__block :deep(.el-card__header) {
  padding: 14px 20px;
  font-weight: 700;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
}

.detail__block-title {
  font-size: 1.05rem;
}

.detail__block :deep(.el-card__body) {
  padding: 20px;
}

.detail__detail-text {
  margin: 0;
  line-height: 1.75;
  color: #606266;
  font-size: 0.95rem;
}

.detail__review-list {
  margin-bottom: 24px;
}

.detail__review-item {
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
}

.detail__review-item:last-of-type {
  border-bottom: none;
}

.detail__review-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.detail__review-user {
  font-weight: 600;
  color: #303133;
}

.detail__review-date {
  margin-left: auto;
  font-size: 0.85rem;
  color: #909399;
}

.detail__review-content {
  margin: 0;
  color: #606266;
  line-height: 1.6;
  font-size: 0.92rem;
}

.detail__review-imgs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.detail__review-img {
  width: 64px;
  height: 64px;
  border-radius: 6px;
}

.detail__reviews-more,
.detail__review-hint {
  margin: 12px 0 0;
  font-size: 0.85rem;
  color: #909399;
}

.detail--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  background: #f5f7fa;
}
</style>
