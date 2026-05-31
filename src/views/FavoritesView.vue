<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Delete, View as ViewIcon, Star } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { isApiError } from '@/api/http'
import {
  favoritesVersion,
  loadUserFavoritesPage,
  toggleServiceFavorite,
} from '@/data/favoritesStore'
import { getAuthUser } from '@/composables/useAuth'

const router = useRouter()
const route = useRoute()

const favoriteServices = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)

const pagedList = ref([])

async function reload() {
  if (!getAuthUser()) {
    favoriteServices.value = []
    total.value = 0
    pagedList.value = []
    return
  }
  listLoading.value = true
  try {
    const data = await loadUserFavoritesPage({
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    favoriteServices.value = data.rows
    total.value = data.total
    pagedList.value = data.rows
  } catch (e) {
    favoriteServices.value = []
    total.value = 0
    pagedList.value = []
    ElMessage.error(isApiError(e) ? e.message : '加载收藏列表失败')
  } finally {
    listLoading.value = false
  }
}

watch(
  () => route.name,
  (n) => {
    if (n === 'favorites') reload()
  },
  { immediate: true },
)

watch(
  () => favoritesVersion.value,
  () => {
    if (route.name === 'favorites') reload()
  },
)

watch([currentPage, pageSize], () => {
  if (route.name === 'favorites') reload()
})

function onPageSizeChange() {
  currentPage.value = 1
}

function formatPrice(s) {
  return `¥${Number(s.price).toFixed(2)} /${s.unit || '次'}`
}

function goDetail(s) {
  router.push({ name: 'service-detail', params: { id: s.id } })
}

async function onRemove(e, s) {
  e.stopPropagation()
  try {
    await ElMessageBox.confirm(`确定从收藏中移除「${s.title}」吗？`, '取消收藏', {
      confirmButtonText: '移除',
      cancelButtonText: '保留',
      type: 'warning',
    })
    const isFavorited = await toggleServiceFavorite(s.id)
    if (!isFavorited) {
      ElMessage.success('已取消收藏')
      reload()
    }
  } catch (err) {
    if (err !== 'cancel' && isApiError(err)) ElMessage.error(err.message)
  }
}
</script>

<template>
  <div class="fav-page">
    <div class="fav-page__inner">
      <h1 class="fav-page__title">我的收藏</h1>

      <template v-if="listLoading || total > 0">
        <el-row v-loading="listLoading" :gutter="20">
          <el-col
            v-for="s in pagedList"
            :key="s.favoriteId"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <el-card class="fav-card" shadow="hover" @click="goDetail(s)">
              <div class="fav-card__img-wrap">
                <el-image
                  v-if="s.coverImage"
                  :src="s.coverImage"
                  fit="cover"
                  class="fav-card__img"
                  lazy
                />
                <div v-else class="fav-card__img fav-card__img--placeholder">
                  {{ (s.title || '服').slice(0, 1) }}
                </div>
                <el-button
                  class="fav-card__del"
                  circle
                  type="info"
                  :icon="Delete"
                  aria-label="取消收藏"
                  @click="onRemove($event, s)"
                />
              </div>
              <div class="fav-card__body">
                <h3 class="fav-card__name">{{ s.title }}</h3>
                <p class="fav-card__price">{{ formatPrice(s) }}</p>
                <div class="fav-card__meta">
                  <span class="fav-card__stat">
                    <el-icon><ViewIcon /></el-icon>
                    {{ s.views }}
                  </span>
                  <span class="fav-card__stat">
                    <el-icon><Star /></el-icon>
                    {{ s.favorites }}
                  </span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <div class="fav-page__pagination">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[12, 24, 48]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            background
            @size-change="onPageSizeChange"
          />
        </div>
      </template>

      <el-empty v-else-if="!listLoading" description="暂无收藏的服务，去家政服务逛逛吧">
        <el-button type="primary" @click="router.push({ name: 'services' })">浏览服务</el-button>
      </el-empty>
    </div>
  </div>
</template>

<style scoped>
.fav-page {
  min-height: calc(100vh - 60px);
  background: #fff;
  padding: 24px 20px 40px;
}

.fav-page__inner {
  max-width: 1200px;
  margin: 0 auto;
}

.fav-page__title {
  margin: 0 0 24px;
  font-size: 1.35rem;
  font-weight: 700;
  color: #303133;
}

.fav-card {
  margin-bottom: 20px;
  border-radius: 12px;
  cursor: pointer;
  border: 1px solid #ebeef5;
  transition: transform 0.2s ease;
}

.fav-card:hover {
  transform: translateY(-2px);
}

.fav-card :deep(.el-card__body) {
  padding: 0;
}

.fav-card__img-wrap {
  position: relative;
  height: 160px;
  overflow: hidden;
  background: #f0f2f5;
}

.fav-card__img {
  width: 100%;
  height: 160px;
  display: block;
}

.fav-card__img--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 600;
  color: #409eff;
  background: #e8f4ff;
}

.fav-card__del {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  width: 36px !important;
  height: 36px !important;
  padding: 0 !important;
  --el-button-bg-color: rgba(0, 0, 0, 0.45);
  --el-button-border-color: transparent;
  --el-button-hover-bg-color: rgba(0, 0, 0, 0.62);
  --el-button-hover-border-color: transparent;
  color: #fff !important;
}

.fav-card__body {
  padding: 14px 16px 16px;
}

.fav-card__name {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 600;
  color: #303133;
}

.fav-card__price {
  margin: 0 0 12px;
  font-size: 1rem;
  font-weight: 700;
  color: #f56c6c;
}

.fav-card__meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 0.85rem;
  color: #909399;
}

.fav-card__stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.fav-page__pagination {
  display: flex;
  justify-content: center;
  margin-top: 8px;
  padding-top: 16px;
}
</style>
