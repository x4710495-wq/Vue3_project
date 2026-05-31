<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Delete, Hide, View, Picture } from '@element-plus/icons-vue'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import {
  deleteEvaluationsByAdmin,
  evaluationStatusOptions,
  evaluationStatusTagType,
  loadAdminEvaluationsPage,
  setEvaluationStatusByAdmin,
} from '@/data/evaluationsStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const serviceNameDraft = ref('')
const userNameDraft = ref('')
const serverNameDraft = ref('')
const statusDraft = ref('')

const serviceNameApplied = ref('')
const userNameApplied = ref('')
const serverNameApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const actionLoadingId = ref('')
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminEvaluationsPage({
      serviceName: serviceNameApplied.value || undefined,
      userName: userNameApplied.value || undefined,
      serverName: serverNameApplied.value || undefined,
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载评价列表失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  serviceNameApplied.value = serviceNameDraft.value.trim()
  userNameApplied.value = userNameDraft.value.trim()
  serverNameApplied.value = serverNameDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  serviceNameDraft.value = ''
  userNameDraft.value = ''
  serverNameDraft.value = ''
  statusDraft.value = ''
  serviceNameApplied.value = ''
  userNameApplied.value = ''
  serverNameApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

function onSelectionChange(rows) {
  selectedRows.value = rows
}

async function onBatchDelete() {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 条评价吗？此操作不可恢复。`,
      '提示',
      { type: 'warning' },
    )
    await deleteEvaluationsByAdmin(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm('确定删除该条评价吗？', '提示', { type: 'warning' })
    await deleteEvaluationsByAdmin([row.id])
    ElMessage.success('删除成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onToggleStatus(row) {
  const nextStatus = row.status === 1 ? 0 : 1
  const action = nextStatus === 0 ? '隐藏' : '显示'
  try {
    await ElMessageBox.confirm(`确定${action}该评价吗？`, '提示', { type: 'warning' })
    actionLoadingId.value = row.id
    await setEvaluationStatusByAdmin(row.id, nextStatus)
    ElMessage.success(`评价已${action}`)
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    actionLoadingId.value = ''
  }
}

watch([currentPage, pageSize], () => {
  if (isAdmin.value) reload()
})

watch(
  isAdmin,
  (ok) => {
    if (ok === false && admin.value) {
      router.replace({ name: 'admin-dashboard' })
      return
    }
    if (ok) reload()
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="isAdmin" class="admin-reviews">
    <el-card shadow="never" class="admin-reviews__filter">
      <el-form inline class="admin-reviews__filter-form" label-width="72px">
        <el-form-item label="服务">
          <el-input
            v-model="serviceNameDraft"
            placeholder="服务名称"
            clearable
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="用户">
          <el-input
            v-model="userNameDraft"
            placeholder="评价用户"
            clearable
            style="width: 120px"
          />
        </el-form-item>
        <el-form-item label="服务者">
          <el-input
            v-model="serverNameDraft"
            placeholder="服务者姓名"
            clearable
            style="width: 120px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="statusDraft"
            placeholder="全部"
            clearable
            style="width: 110px"
          >
            <el-option
              v-for="opt in evaluationStatusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label-width="0">
          <el-button type="primary" :icon="Search" @click="onSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="admin-reviews__main">
      <div class="admin-reviews__toolbar">
        <el-button type="danger" plain :icon="Delete" :disabled="!canBatchDelete" @click="onBatchDelete">
          删除
        </el-button>
      </div>

      <el-table
        v-loading="listLoading"
        :data="tableData"
        stripe
        border
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column prop="reviewId" label="ID" width="80" />
        <el-table-column prop="orderNo" label="订单" width="88" />
        <el-table-column prop="userName" label="用户" width="100" />
        <el-table-column prop="serverName" label="服务者" width="100" />
        <el-table-column prop="serviceName" label="服务" min-width="120" show-overflow-tooltip />
        <el-table-column label="评分" width="150">
          <template #default="{ row }">
            <el-rate :model-value="row.rating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column label="评价图片" width="140">
          <template #default="{ row }">
            <div v-if="row.images?.length" class="admin-reviews__imgs">
              <a
                v-for="(img, i) in row.images.slice(0, 3)"
                :key="`${row.id}-${i}-${img}`"
                :href="img"
                target="_blank"
                rel="noopener noreferrer"
                class="admin-reviews__img-link"
              >
                <img
                  :src="img"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                  alt="评价图片"
                  class="admin-reviews__img"
                />
              </a>
            </div>
            <span v-else class="admin-reviews__no-img">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评价内容" min-width="180" show-overflow-tooltip />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="evaluationStatusTagType(row.status)" size="small" effect="light">
              {{ row.statusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="评价时间" width="170" />
        <el-table-column label="操作" width="88" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              :type="row.status === 1 ? 'warning' : 'success'"
              :icon="row.status === 1 ? Hide : View"
              :title="row.status === 1 ? '隐藏' : '显示'"
              :loading="actionLoadingId === row.id"
              @click="onToggleStatus(row)"
            />
            <el-button link type="danger" :icon="Delete" title="删除" @click="onRowDelete(row)" />
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-reviews__pagination">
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
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="服务评价管理仅管理员可操作。" />
</template>

<style scoped>
.admin-reviews__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-reviews__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-reviews__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-reviews__main {
  border: none;
  border-radius: 4px;
}

.admin-reviews__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-reviews__toolbar {
  margin-bottom: 16px;
}

.admin-reviews__imgs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.admin-reviews__img-link {
  display: block;
  flex-shrink: 0;
}

.admin-reviews__img {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
  display: block;
  background: #f5f7fa;
}

.admin-reviews__no-img {
  color: #c0c4cc;
}

.admin-reviews__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
