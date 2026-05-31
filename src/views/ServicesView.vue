<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, View as ViewIcon, ChatDotRound } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import {
  catalogVersion,
  loadEnabledCategories,
  loadUserServicesPage,
  userCatalogLoading,
} from '@/data/servicesCatalog'
import { serviceCoverUrl } from '@/data/adminServicesStore'

const router = useRouter()
const route = useRoute()

/** all 表示全部；否则为分类 id 字符串 */
const categorySlug = ref('all')
const keyword = ref('')
const keywordApplied = ref('')

const categoryOptions = ref(/** @type {{ label: string, value: string }[]} */ ([]))
const services = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(12)

const tabItems = computed(() => [{ label: '全部', value: 'all' }, ...categoryOptions.value])

const selectValue = computed({
  get() {
    return categorySlug.value === 'all' ? '' : categorySlug.value
  },
  set(v) {
    categorySlug.value = v || 'all'
  },
})

const filteredServices = computed(() => {
  catalogVersion.value
  return services.value
})

async function loadCategories() {
  try {
    const rows = await loadEnabledCategories()
    categoryOptions.value = rows.map((c) => ({
      label: c.name,
      value: String(c.id),
    }))
  } catch {
    categoryOptions.value = []
  }
}

async function fetchList() {
  try {
    const categoryId =
      categorySlug.value === 'all' ? '' : Number(categorySlug.value) || ''
    const data = await loadUserServicesPage({
      categoryId,
      name: keywordApplied.value || undefined,
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    services.value = data.rows
    total.value = data.total
  } catch (e) {
    services.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载服务列表失败')
  }
}

function onSearch() {
  keywordApplied.value = keyword.value.trim()
  currentPage.value = 1
  fetchList()
}

function applyQueryCategory() {
  if (route.name !== 'services') return
  const q = route.query.category
  if (typeof q === 'string' && q && categoryOptions.value.some((o) => o.value === q)) {
    if (categorySlug.value !== q) categorySlug.value = q
  } else if (categorySlug.value !== 'all') {
    categorySlug.value = 'all'
  }
}

watch(
  () => [route.name, route.query.category, categoryOptions.value.length],
  () => applyQueryCategory(),
)

watch(categorySlug, (slug) => {
  if (route.name !== 'services') return
  const want = slug === 'all' ? undefined : slug
  const cur = route.query.category
  if (cur === want || (cur === undefined && want === undefined)) return
  router.replace({ name: 'services', query: want ? { category: want } : {} })
})

watch([categorySlug, currentPage, pageSize], () => {
  if (route.name === 'services') fetchList()
})

function serviceImage(s) {
  return serviceCoverUrl(s) || `https://picsum.photos/seed/${s.seed}/480/300`
}

function formatPriceRow(s) {
  return `¥${Number(s.price).toFixed(2)} /${s.unit || '次'}`
}

function openDetail(id) {
  router.push({ name: 'service-detail', params: { id } })
}

onMounted(async () => {
  await loadCategories()
  applyQueryCategory()
  await fetchList()
})
</script>

<template>
  <div v-loading="userCatalogLoading" class="services-page">
    <div class="services-page__inner">
      <h1 class="services-page__title">家政服务</h1>

      <div class="services-page__toolbar">
        <el-select
          v-model="selectValue"
          class="services-page__select"
          placeholder="选择分类"
          clearable
          filterable
        >
          <el-option
            v-for="opt in categoryOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-input
          v-model="keyword"
          class="services-page__search"
          placeholder="搜索服务名称"
          clearable
          :prefix-icon="Search"
          @keyup.enter="onSearch"
        />
        <el-button type="primary" @click="onSearch">搜索</el-button>
      </div>

      <el-tabs v-model="categorySlug" class="services-page__tabs">
        <el-tab-pane v-for="t in tabItems" :key="t.value" :label="t.label" :name="t.value" />
      </el-tabs>

      <el-row :gutter="20">
        <el-col v-for="s in filteredServices" :key="s.id" :xs="24" :sm="12" :md="6">
          <el-card class="svc-card" shadow="hover" @click="openDetail(s.id)">
            <div class="svc-card__img-wrap">
              <el-image :src="serviceImage(s)" fit="cover" class="svc-card__img" lazy />
            </div>
            <div class="svc-card__body">
              <h3 class="svc-card__name">{{ s.title }}</h3>
              <p class="svc-card__desc">{{ s.desc }}</p>
              <div class="svc-card__foot">
                <span class="svc-card__price">{{ formatPriceRow(s) }}</span>
                <div class="svc-card__stats">
                  <span class="svc-card__stat">
                    <el-icon><ViewIcon /></el-icon>
                    {{ s.views }}
                  </span>
                  <span class="svc-card__stat">
                    <el-icon><ChatDotRound /></el-icon>
                    {{ s.comments }}
                  </span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-empty v-if="!filteredServices.length && !userCatalogLoading" description="暂无符合条件的服务" />

      <div v-if="total > pageSize" class="services-page__pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[12, 24, 48]"
          layout="total, sizes, prev, pager, next"
          background
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.services-page {
  background: #fff;
  min-height: calc(100vh - 60px);
  padding-bottom: 48px;
}

.services-page__inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px 40px;
}

.services-page__title {
  margin: 0 0 20px;
  font-size: 1.5rem;
  font-weight: 700;
  color: #303133;
}

.services-page__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  margin-bottom: 8px;
}

.services-page__select {
  width: 200px;
  min-width: 160px;
}

.services-page__search {
  flex: 1;
  min-width: 200px;
  max-width: 360px;
}

.services-page__tabs {
  margin-bottom: 20px;
}

.services-page__tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.services-page__pagination {
  display: flex;
  justify-content: center;
  margin-top: 28px;
}

.svc-card {
  margin-bottom: 20px;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
}

.svc-card__img-wrap {
  height: 160px;
  overflow: hidden;
}

.svc-card__img {
  width: 100%;
  height: 100%;
}

.svc-card__body {
  padding: 4px 0 0;
}

.svc-card__name {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 600;
  color: #303133;
}

.svc-card__desc {
  margin: 0 0 12px;
  font-size: 0.85rem;
  color: #909399;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.svc-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.svc-card__price {
  font-size: 0.95rem;
  font-weight: 600;
  color: #f56c6c;
}

.svc-card__stats {
  display: flex;
  gap: 12px;
  font-size: 0.8rem;
  color: #909399;
}

.svc-card__stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
</style>
