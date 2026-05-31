<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import {
  ensureUserSession,
  loadUserOrdersPage,
  orderStatusOptions,
  statusLabel,
  statusTagType,
} from '@/data/ordersStore'
import { getOrderReview } from '@/data/orderReviewsStore'

const route = useRoute()
const router = useRouter()

const statusDraft = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const pagedOrders = computed(() => tableData.value)

async function reload() {
  listLoading.value = true
  try {
    await ensureUserSession()
    const data = await loadUserOrdersPage({
      status: statusApplied.value,
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载订单列表失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  statusDraft.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

function goToDetail(row) {
  if (row.status === 'completed' && !getOrderReview(row.id)) {
    router.push({ name: 'order-review', params: { id: row.id } })
    return
  }
  router.push({ name: 'order-detail', params: { id: row.id } })
}

function formatMoney(n) {
  return `¥${Number(n).toFixed(2)}`
}

watch([currentPage, pageSize], () => {
  if (route.name === 'orders') reload()
})

watch(
  () => route.name,
  (n) => {
    if (n === 'orders') reload()
  },
)

onMounted(() => {
  if (route.name === 'orders') reload()
})
</script>

<template>
  <div class="orders-page">
    <div class="orders-page__inner">
      <h1 class="orders-page__title">我的订单</h1>

      <el-card class="orders-page__toolbar" shadow="never">
        <div class="orders-page__filter">
          <span class="orders-page__filter-label">订单状态</span>
          <el-select
            v-model="statusDraft"
            placeholder="请选择订单状态"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="opt in orderStatusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-button type="primary" :icon="Search" @click="onSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="onReset">重置</el-button>
        </div>
      </el-card>

      <el-card class="orders-page__table-card" shadow="never">
        <el-table v-loading="listLoading" :data="pagedOrders" stripe border style="width: 100%">
          <el-table-column prop="orderNo" label="订单号" min-width="168" show-overflow-tooltip />
          <el-table-column label="服务名称" min-width="200">
            <template #default="{ row }">
              <div class="orders-page__svc">
                <el-image
                  v-if="row.coverImage"
                  :src="row.coverImage"
                  class="orders-page__svc-thumb"
                  fit="cover"
                  lazy
                />
                <span v-else class="orders-page__svc-thumb orders-page__svc-thumb--placeholder">
                  {{ (row.serviceName || '服').slice(0, 1) }}
                </span>
                <span>{{ row.serviceName }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="订单状态" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="statusTagType(row.status)" effect="light">
                {{ statusLabel(row) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="appointmentTime" label="预约时间" min-width="170" />
          <el-table-column prop="quantity" label="数量" width="72" align="center" />
          <el-table-column label="总金额" width="110" align="right">
            <template #default="{ row }">
              <span class="orders-page__money">{{ formatMoney(row.totalAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="下单时间" min-width="170" />
          <el-table-column label="操作" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="goToDetail(row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="orders-page__pagination">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            background
          />
        </div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.orders-page {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 40px;
}

.orders-page__inner {
  max-width: 1200px;
  margin: 0 auto;
}

.orders-page__title {
  margin: 0 0 20px;
  font-size: 1.35rem;
  font-weight: 700;
  color: #303133;
}

.orders-page__toolbar {
  margin-bottom: 16px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.orders-page__toolbar :deep(.el-card__body) {
  padding: 16px 20px;
}

.orders-page__filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.orders-page__filter-label {
  font-size: 0.95rem;
  color: #606266;
}

.orders-page__table-card {
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.orders-page__table-card :deep(.el-card__body) {
  padding: 0;
}

.orders-page__svc {
  display: flex;
  align-items: center;
  gap: 10px;
}

.orders-page__svc-thumb {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  flex-shrink: 0;
}

.orders-page__svc-thumb--placeholder {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #e8f4ff;
  color: #409eff;
  font-size: 0.95rem;
  font-weight: 600;
}

.orders-page__money {
  color: #f56c6c;
  font-weight: 600;
}

.orders-page__pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 20px;
  border-top: 1px solid #ebeef5;
}
</style>
