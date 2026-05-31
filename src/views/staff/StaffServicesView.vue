<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import {
  loadAdminServicesPage,
  loadCategoryOptionsForAdmin,
} from '@/services/servicesAdminService'
import { serviceCoverUrl, serviceShelfLabel, serviceShelfOptions } from '@/data/adminServicesStore'

const router = useRouter()
const session = computed(() => getAdminUser())

const categoryOptions = ref(/** @type {{ id: number, name: string }[]} */ ([]))

const categoryDraft = ref(/** @type {number | ''} */ (''))
const nameDraft = ref('')
const statusDraft = ref('')
const categoryApplied = ref(/** @type {number | ''} */ (''))
const nameApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const detailVisible = ref(false)
const detailRow = ref(null)

const categoryNameMap = computed(() => {
  const m = /** @type {Record<string, string>} */ ({})
  categoryOptions.value.forEach((c) => {
    m[String(c.id)] = c.name
  })
  return m
})

const pagedList = computed(() => tableData.value)

async function loadCategories() {
  try {
    categoryOptions.value = await loadCategoryOptionsForAdmin()
  } catch {
    categoryOptions.value = []
  }
}

async function reload() {
  listLoading.value = true
  try {
    const data = await loadAdminServicesPage({
      categoryId: categoryApplied.value || '',
      name: nameApplied.value || undefined,
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载服务列表失败')
  } finally {
    listLoading.value = false
  }
}

function categoryLabel(row) {
  return row.categoryName || categoryNameMap.value[String(row.categoryId ?? row.category)] || '—'
}

function formatPrice(n) {
  return Number(n).toFixed(2)
}

function onSearch() {
  categoryApplied.value = categoryDraft.value
  nameApplied.value = nameDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  categoryDraft.value = ''
  nameDraft.value = ''
  statusDraft.value = ''
  categoryApplied.value = ''
  nameApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

function openDetail(row) {
  detailRow.value = row
  detailVisible.value = true
}

watch([currentPage, pageSize], () => reload())

watch(
  session,
  (u) => {
    if (u && u.role !== 'staff') {
      router.replace({ name: 'admin-dashboard' })
    }
  },
  { immediate: true },
)

onMounted(async () => {
  await loadCategories()
  await reload()
})
</script>

<template>
  <div class="staff-services">
    <el-card shadow="never" class="staff-services__filter">
      <el-form inline class="staff-services__filter-form">
        <el-form-item label="服务分类">
          <el-select
            v-model="categoryDraft"
            placeholder="请选择服务分类"
            clearable
            style="width: 180px"
          >
            <el-option
              v-for="c in categoryOptions"
              :key="c.id"
              :label="c.name"
              :value="c.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="服务名称">
          <el-input
            v-model="nameDraft"
            placeholder="请输入服务名称"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="请选择状态" clearable style="width: 140px">
            <el-option
              v-for="opt in serviceShelfOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="onSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="staff-services__main">
      <el-table v-loading="listLoading" :data="pagedList" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column label="服务分类" min-width="110">
          <template #default="{ row }">{{ categoryLabel(row) }}</template>
        </el-table-column>
        <el-table-column prop="title" label="服务名称" min-width="130" show-overflow-tooltip />
        <el-table-column prop="desc" label="服务描述" min-width="180" show-overflow-tooltip />
        <el-table-column label="服务详情" width="100" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
        <el-table-column label="封面图" width="88" align="center">
          <template #default="{ row }">
            <el-image :src="serviceCoverUrl(row)" class="staff-services__cover" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column label="价格" width="100" align="right">
          <template #default="{ row }">{{ formatPrice(row.price) }}</template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="72" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <span
              :class="
                row.status === 'on_shelf'
                  ? 'staff-services__status--on'
                  : 'staff-services__status--off'
              "
            >
              {{ serviceShelfLabel(row.status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="views" label="浏览次数" width="96" align="center" />
      </el-table>

      <div class="staff-services__pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </el-card>

    <el-dialog v-model="detailVisible" title="服务详情" width="560px" destroy-on-close>
      <template v-if="detailRow">
        <p class="staff-services__detail-title">{{ detailRow.title }}</p>
        <p class="staff-services__detail-meta">
          {{ categoryLabel(detailRow) }} · {{ formatPrice(detailRow.price) }}元/{{
            detailRow.unit
          }}
          · {{ serviceShelfLabel(detailRow.status) }}
        </p>
        <div class="staff-services__detail-body">{{ detailRow.detail }}</div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.staff-services__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.staff-services__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.staff-services__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.staff-services__main {
  border: none;
  border-radius: 4px;
}

.staff-services__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.staff-services__cover {
  width: 48px;
  height: 48px;
  border-radius: 6px;
}

.staff-services__status--on {
  color: #67c23a;
  font-weight: 500;
}

.staff-services__status--off {
  color: #909399;
}

.staff-services__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.staff-services__detail-title {
  margin: 0 0 8px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #303133;
}

.staff-services__detail-meta {
  margin: 0 0 16px;
  font-size: 0.9rem;
  color: #909399;
}

.staff-services__detail-body {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.75;
  color: #606266;
  white-space: pre-wrap;
}
</style>
