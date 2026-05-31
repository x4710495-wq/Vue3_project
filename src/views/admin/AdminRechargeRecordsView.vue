<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Refresh, Check } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import {
  confirmRechargeByAdmin,
  loadAdminRechargesPage,
  rechargeMethodLabel,
  rechargeMethodOptions,
  rechargeStatusLabel,
  rechargeStatusOptions,
  rechargeStatusTagType,
} from '@/data/rechargesStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const rechargeNoDraft = ref('')
const usernameDraft = ref('')
const methodDraft = ref('')
const statusDraft = ref('')

const rechargeNoApplied = ref('')
const usernameApplied = ref('')
const methodApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const confirmLoadingId = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminRechargesPage({
      rechargeNo: rechargeNoApplied.value || undefined,
      username: usernameApplied.value || undefined,
      paymentMethod: methodApplied.value || '',
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载充值记录失败')
  } finally {
    listLoading.value = false
  }
}

function formatMoney(n) {
  return Number(n).toFixed(2)
}

function canConfirm(row) {
  return row.apiStatus === 0 || row.status === 0
}

async function onConfirm(row) {
  if (!canConfirm(row)) return
  try {
    await ElMessageBox.confirm(
      `确定将订单「${row.rechargeNo}」手动确认为支付成功？`,
      '确认充值',
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' },
    )
    confirmLoadingId.value = row.id
    await confirmRechargeByAdmin(row.id)
    ElMessage.success('已确认支付成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    confirmLoadingId.value = ''
  }
}

function onSearch() {
  rechargeNoApplied.value = rechargeNoDraft.value.trim()
  usernameApplied.value = usernameDraft.value.trim()
  methodApplied.value = methodDraft.value
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  rechargeNoDraft.value = ''
  usernameDraft.value = ''
  methodDraft.value = ''
  statusDraft.value = ''
  rechargeNoApplied.value = ''
  usernameApplied.value = ''
  methodApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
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
  <div v-if="isAdmin" class="admin-recharge">
    <el-card shadow="never" class="admin-recharge__filter">
      <el-form inline class="admin-recharge__filter-form" label-width="88px">
        <el-form-item label="订单号">
          <el-input
            v-model="rechargeNoDraft"
            placeholder="充值订单号"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="用户名">
          <el-input
            v-model="usernameDraft"
            placeholder="用户名"
            clearable
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="支付方式">
          <el-select
            v-model="methodDraft"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="opt in rechargeMethodOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="statusDraft"
            placeholder="全部"
            clearable
            style="width: 130px"
          >
            <el-option
              v-for="opt in rechargeStatusOptions"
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

    <el-card shadow="never" class="admin-recharge__main">
      <el-table v-loading="listLoading" :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="72" align="center" />
        <el-table-column prop="rechargeNo" label="订单号" min-width="180" show-overflow-tooltip />
        <el-table-column prop="userName" label="用户" width="100" />
        <el-table-column label="充值金额" width="110" align="right">
          <template #default="{ row }">¥{{ formatMoney(row.amount) }}</template>
        </el-table-column>
        <el-table-column label="支付方式" width="100" align="center">
          <template #default="{ row }">{{ rechargeMethodLabel(row.method) }}</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="168" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="rechargeStatusTagType(row.status)" effect="light" size="small">
              {{ rechargeStatusLabel(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="88" align="center" fixed="right">
          <template #default="{ row }">
            <el-tooltip v-if="canConfirm(row)" content="手动确认成功" placement="top">
              <el-button
                link
                type="primary"
                :icon="Check"
                :loading="confirmLoadingId === row.id"
                @click="onConfirm(row)"
              />
            </el-tooltip>
            <span v-else class="admin-recharge__muted">—</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-recharge__pagination">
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

  <el-result v-else icon="warning" title="暂无权限" sub-title="充值记录仅管理员可查看。" />
</template>

<style scoped>
.admin-recharge__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-recharge__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-recharge__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-recharge__main {
  border: none;
  border-radius: 4px;
}

.admin-recharge__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-recharge__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-recharge__muted {
  color: #c0c4cc;
}
</style>
