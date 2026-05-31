<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, UserFilled, Close } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import {
  assignServerToAssignment,
  assignmentStatusOptions,
  cancelAssignmentServer,
  loadAdminAssignmentsPage,
  statusLabel,
  statusTagType,
} from '@/data/ordersStore'
import { loadAssignableProviders } from '@/services/serversService'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const orderNoDraft = ref('')
const userNameDraft = ref('')
const serverNameDraft = ref('')
const serviceNameDraft = ref('')
const statusDraft = ref('')

const orderNoApplied = ref('')
const userNameApplied = ref('')
const serverNameApplied = ref('')
const serviceNameApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const assignVisible = ref(false)
const assignRow = ref(null)
const assignProviderId = ref('')
const assignSubmitting = ref(false)
const cancelSubmittingId = ref('')

const providers = ref([])

async function loadProviders() {
  try {
    providers.value = await loadAssignableProviders()
  } catch (e) {
    providers.value = []
    ElMessage.error(isApiError(e) ? e.message : '加载可指派服务者失败')
  }
}

const pagedList = computed(() => tableData.value)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminAssignmentsPage({
      orderNo: orderNoApplied.value || undefined,
      userName: userNameApplied.value || undefined,
      serverName: serverNameApplied.value || undefined,
      serviceName: serviceNameApplied.value || undefined,
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载分配记录失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  orderNoApplied.value = orderNoDraft.value.trim()
  userNameApplied.value = userNameDraft.value.trim()
  serverNameApplied.value = serverNameDraft.value.trim()
  serviceNameApplied.value = serviceNameDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  orderNoDraft.value = ''
  userNameDraft.value = ''
  serverNameDraft.value = ''
  serviceNameDraft.value = ''
  statusDraft.value = ''
  orderNoApplied.value = ''
  userNameApplied.value = ''
  serverNameApplied.value = ''
  serviceNameApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

function displayTime(t) {
  return t || '—'
}

/** 待分配且尚未指派服务者 */
function canAssign(row) {
  return row.apiStatus === 1 && !row.hasServer
}

/** 待分配且已指派服务者，可取消分配 */
function canCancelAssign(row) {
  return row.apiStatus === 1 && row.hasServer
}

async function openAssign(row) {
  if (!canAssign(row)) {
    ElMessage.warning('仅「待分配」且未指派服务者的记录可分配')
    return
  }
  await loadProviders()
  if (!providers.value.length) {
    ElMessage.warning('暂无已通过实名认证的服务者，请先在「服务者认证」中审核通过')
    return
  }
  assignRow.value = row
  assignProviderId.value = providers.value[0]?.id || ''
  assignVisible.value = true
}

async function onConfirmAssign() {
  if (!assignRow.value) return
  const p = providers.value.find((x) => x.id === assignProviderId.value)
  if (!p) {
    ElMessage.warning('请选择服务者')
    return
  }
  assignSubmitting.value = true
  try {
    await assignServerToAssignment(assignRow.value.id, {
      serverId: p.id,
      appointmentTime: assignRow.value.appointmentTime,
    })
    ElMessage.success(`已指派服务者：${p.name}`)
    assignVisible.value = false
    assignRow.value = null
    reload()
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '分配失败')
  } finally {
    assignSubmitting.value = false
  }
}

async function onCancelAssign(row) {
  if (!canCancelAssign(row)) return
  try {
    await ElMessageBox.confirm(
      `确定取消订单「${row.orderNo}」的服务者分配？取消后可重新指派。`,
      '取消分配',
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '返回' },
    )
    cancelSubmittingId.value = row.id
    await cancelAssignmentServer(row.id)
    ElMessage.success('已取消分配')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    cancelSubmittingId.value = ''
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
    if (ok) {
      loadProviders()
      reload()
    }
  },
  { immediate: true },
)

onMounted(() => {
  if (isAdmin.value) loadProviders()
})
</script>

<template>
  <div v-if="isAdmin" class="admin-orders">
    <el-card shadow="never" class="admin-orders__filter">
      <el-form inline class="admin-orders__filter-form" label-width="88px">
        <el-form-item label="订单号">
          <el-input
            v-model="orderNoDraft"
            placeholder="请输入订单号"
            clearable
            style="width: 168px"
          />
        </el-form-item>
        <el-form-item label="用户">
          <el-input
            v-model="userNameDraft"
            placeholder="用户姓名"
            clearable
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="服务者">
          <el-input
            v-model="serverNameDraft"
            placeholder="服务者姓名"
            clearable
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="服务名称">
          <el-input
            v-model="serviceNameDraft"
            placeholder="服务名称"
            clearable
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="分配状态">
          <el-select
            v-model="statusDraft"
            placeholder="请选择状态"
            clearable
            style="width: 140px"
          >
            <el-option
              v-for="opt in assignmentStatusOptions"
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

    <el-card shadow="never" class="admin-orders__main">
      <el-table v-loading="listLoading" :data="pagedList" stripe border style="width: 100%">
        <el-table-column prop="id" label="分配ID" width="80" align="center" />
        <el-table-column prop="orderNo" label="订单号" min-width="168" show-overflow-tooltip />
        <el-table-column prop="userName" label="用户" width="100" />
        <el-table-column prop="serviceName" label="服务" min-width="120" show-overflow-tooltip />
        <el-table-column label="服务者" width="100">
          <template #default="{ row }">
            {{ row.providerName || '—' }}
          </template>
        </el-table-column>
        <el-table-column label="服务开始时间" min-width="168">
          <template #default="{ row }">{{ displayTime(row.serviceStartTime) }}</template>
        </el-table-column>
        <el-table-column label="服务结束时间" min-width="168">
          <template #default="{ row }">{{ displayTime(row.serviceEndTime) }}</template>
        </el-table-column>
        <el-table-column prop="appointmentTime" label="预约时间" min-width="168" />
        <el-table-column label="分配人" width="100">
          <template #default="{ row }">{{ row.assignedByName || '—' }}</template>
        </el-table-column>
        <el-table-column label="分配状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="light" size="small">
              {{ statusLabel(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-tooltip v-if="canAssign(row)" content="分配服务者" placement="top">
              <el-button link type="primary" :icon="UserFilled" @click="openAssign(row)" />
            </el-tooltip>
            <el-tooltip v-else-if="canCancelAssign(row)" content="取消分配" placement="top">
              <el-button
                link
                type="danger"
                :icon="Close"
                :loading="cancelSubmittingId === row.id"
                @click="onCancelAssign(row)"
              />
            </el-tooltip>
            <span v-else class="admin-orders__op-muted">—</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-orders__pagination">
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

    <el-dialog v-model="assignVisible" title="指派服务者" width="420px" destroy-on-close>
      <template v-if="assignRow">
        <p class="admin-orders__assign-tip">
          订单 <strong>{{ assignRow.orderNo }}</strong> · {{ assignRow.serviceName }}
        </p>
        <el-form label-width="88px">
          <el-form-item label="服务者" required>
            <el-select v-model="assignProviderId" placeholder="请选择服务者" style="width: 100%">
              <el-option
                v-for="p in providers"
                :key="p.id"
                :label="`${p.name}（${p.phone}）`"
                :value="p.id"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </template>
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" :loading="assignSubmitting" @click="onConfirmAssign">
          确定分配
        </el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="服务预约订单管理仅管理员可操作。" />
</template>

<style scoped>
.admin-orders__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-orders__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-orders__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-orders__main {
  border: none;
  border-radius: 4px;
}

.admin-orders__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-orders__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-orders__op-muted {
  color: #c0c4cc;
}

.admin-orders__assign-tip {
  margin: 0 0 16px;
  font-size: 0.95rem;
  color: #606266;
}
</style>
