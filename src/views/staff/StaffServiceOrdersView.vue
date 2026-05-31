<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { getStaffProvider } from '@/composables/useStaffProvider'
import { isApiError } from '@/api/http'
import { serverSessionVersion } from '@/services/authServer'
import {
  assignmentStatusOptions,
  completeStaffAssignment,
  loadStaffAssignmentsPage,
  statusLabel,
  statusTagType,
  updateStaffAssignmentTimes,
} from '@/data/ordersStore'

const router = useRouter()
const session = computed(() => getAdminUser())

const provider = computed(() => {
  serverSessionVersion.value
  return getStaffProvider()
})

const statusDraft = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const actionLoadingId = ref('')

const pagedList = computed(() => tableData.value)

async function reload() {
  if (!provider.value) {
    tableData.value = []
    total.value = 0
    return
  }
  listLoading.value = true
  try {
    const data = await loadStaffAssignmentsPage({
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载任务列表失败')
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

function displayTime(t) {
  return t || '—'
}

/** 待分配状态：可打卡、可完成 */
function canOperate(row) {
  return row.apiStatus === 1
}

function canComplete(row) {
  return row.apiStatus === 1
}

async function onStartService(row) {
  if (!canOperate(row)) return
  actionLoadingId.value = row.id
  try {
    await updateStaffAssignmentTimes(row.id, {
      serviceStartTime: new Date(),
    })
    ElMessage.success('已记录服务开始时间')
    reload()
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '打卡失败')
  } finally {
    actionLoadingId.value = ''
  }
}

async function onMarkCompleted(row) {
  if (!canComplete(row)) {
    ElMessage.warning('仅待分配状态的任务可标记完成')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认将任务「${row.orderNo}」标记为已完成？`,
      '完成服务',
      { type: 'info', confirmButtonText: '确认完成', cancelButtonText: '取消' },
    )
    actionLoadingId.value = row.id
    await completeStaffAssignment(row.id)
    ElMessage.success('服务已完成')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    actionLoadingId.value = ''
  }
}

watch([currentPage, pageSize], () => {
  if (provider.value) reload()
})

watch(provider, () => {
  if (provider.value) reload()
})

watch(
  session,
  (u) => {
    if (u && u.role !== 'staff') {
      router.replace({ name: 'admin-dashboard' })
    }
  },
  { immediate: true },
)

onMounted(() => {
  if (provider.value) reload()
})
</script>

<template>
  <div v-if="!provider" class="staff-orders">
    <el-card shadow="never" class="staff-orders__main">
      <el-result
        icon="warning"
        title="未关联服务者档案"
        sub-title="当前账号无法查看任务，请使用已注册的服务者账号登录。"
      >
        <template #extra>
          <el-button type="primary" @click="router.push({ name: 'staff-home' })">返回首页</el-button>
        </template>
      </el-result>
    </el-card>
  </div>

  <div v-else class="staff-orders">
    <el-card shadow="never" class="staff-orders__filter">
      <el-form inline class="staff-orders__filter-form">
        <el-form-item label="任务状态">
          <el-select
            v-model="statusDraft"
            placeholder="请选择状态"
            clearable
            style="width: 160px"
          >
            <el-option
              v-for="opt in assignmentStatusOptions"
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

    <el-card shadow="never" class="staff-orders__main">
      <el-table v-loading="listLoading" :data="pagedList" stripe border style="width: 100%">
        <el-table-column prop="id" label="任务ID" width="80" align="center" />
        <el-table-column prop="orderNo" label="订单号" min-width="168" show-overflow-tooltip />
        <el-table-column prop="serviceName" label="服务" min-width="120" show-overflow-tooltip />
        <el-table-column prop="contactName" label="联系人" width="100" />
        <el-table-column prop="contactPhone" label="联系电话" width="120" />
        <el-table-column label="服务开始时间" min-width="168">
          <template #default="{ row }">{{ displayTime(row.serviceStartTime) }}</template>
        </el-table-column>
        <el-table-column label="服务结束时间" min-width="168">
          <template #default="{ row }">{{ displayTime(row.serviceEndTime) }}</template>
        </el-table-column>
        <el-table-column prop="appointmentTime" label="预约时间" min-width="168" />
        <el-table-column prop="address" label="服务地址" min-width="180" show-overflow-tooltip />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="light" size="small">
              {{ statusLabel(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <template v-if="canOperate(row)">
              <el-button
                v-if="!row.serviceStartTime"
                link
                type="primary"
                :loading="actionLoadingId === row.id"
                @click="onStartService(row)"
              >
                开始服务
              </el-button>
              <el-button
                link
                type="success"
                :loading="actionLoadingId === row.id"
                @click="onMarkCompleted(row)"
              >
                完成服务
              </el-button>
            </template>
            <span v-else class="staff-orders__op-muted">—</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="staff-orders__pagination">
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
</template>

<style scoped>
.staff-orders__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.staff-orders__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.staff-orders__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.staff-orders__main {
  border: none;
  border-radius: 4px;
}

.staff-orders__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.staff-orders__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.staff-orders__op-muted {
  color: #c0c4cc;
}
</style>
