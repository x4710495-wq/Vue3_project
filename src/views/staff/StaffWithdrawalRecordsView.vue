<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import { getStaffProvider } from '@/composables/useStaffProvider'
import { refreshCurrentServer, serverSessionVersion } from '@/services/authServer'
import {
  loadStaffWithdrawsPage,
  submitStaffWithdraw,
  withdrawStatusLabel,
  withdrawStatusOptions,
  withdrawStatusTagType,
} from '@/data/withdrawsStore'
import { withdrawsVersion } from '@/data/withdrawsVersion'

const router = useRouter()
const session = computed(() => getAdminUser())

const provider = computed(() => {
  serverSessionVersion.value
  return getStaffProvider()
})

const withdrawableBalance = computed(() => {
  const b = provider.value?.balance
  return Math.round((Number(b) || 0) * 100) / 100
})

const statusDraft = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const applyVisible = ref(false)
const applySubmitting = ref(false)
const applyFormRef = ref()

const applyForm = reactive({
  amount: undefined,
  remark: '',
})

const applyRules = {
  amount: [
    { required: true, message: '请输入提现金额', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        const n = Number(value)
        if (!Number.isFinite(n) || n <= 0) {
          callback(new Error('请输入有效提现金额'))
          return
        }
        if (n > withdrawableBalance.value) {
          callback(new Error('提现金额不能超过可提现余额'))
          return
        }
        callback()
      },
      trigger: 'blur',
    },
  ],
}

function formatMoney(n) {
  return Number(n).toFixed(2)
}

async function reload() {
  if (!provider.value) {
    tableData.value = []
    total.value = 0
    return
  }
  listLoading.value = true
  try {
    const data = await loadStaffWithdrawsPage({
      status: statusApplied.value,
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载提现记录失败')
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

function resetApplyForm() {
  applyForm.amount = undefined
  applyForm.remark = ''
}

function openApply() {
  if (!provider.value) return
  if (withdrawableBalance.value <= 0) {
    ElMessage.warning('当前无可提现余额')
    return
  }
  resetApplyForm()
  applyVisible.value = true
}

async function onConfirmApply() {
  if (!provider.value || !applyFormRef.value) return
  try {
    await applyFormRef.value.validate()
  } catch {
    return
  }
  applySubmitting.value = true
  try {
    const result = await submitStaffWithdraw({
      amount: Number(applyForm.amount),
      remark: applyForm.remark.trim() || undefined,
    })
    ElMessage.success(
      result?.withdrawNo
        ? `提现申请已提交（${result.withdrawNo}），请等待管理员审核`
        : '提现申请已提交，请等待管理员审核',
    )
    applyVisible.value = false
    await refreshCurrentServer()
    reload()
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '提交失败')
  } finally {
    applySubmitting.value = false
  }
}

watch(provider, () => {
  if (provider.value) reload()
}, { immediate: true })

watch([currentPage, pageSize], () => {
  if (provider.value) reload()
})

watch(
  () => withdrawsVersion.value,
  () => reload(),
)

watch(
  session,
  (u) => {
    if (u && u.role !== 'staff') {
      router.replace({ name: 'admin-dashboard' })
    }
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="!provider" class="staff-withdraw">
    <el-card shadow="never" class="staff-withdraw__main">
      <el-result
        icon="warning"
        title="未关联服务者档案"
        sub-title="当前账号无法申请提现，请使用已注册的服务者账号登录。"
      >
        <template #extra>
          <el-button type="primary" @click="router.push({ name: 'staff-home' })">返回首页</el-button>
        </template>
      </el-result>
    </el-card>
  </div>

  <div v-else class="staff-withdraw">
    <el-card shadow="never" class="staff-withdraw__filter">
      <el-form inline class="staff-withdraw__filter-form" label-width="56px">
        <el-form-item label="状态">
          <el-select
            v-model="statusDraft"
            placeholder="请选择状态"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="opt in withdrawStatusOptions"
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

    <el-card shadow="never" class="staff-withdraw__toolbar-card">
      <div class="staff-withdraw__toolbar">
        <el-button type="primary" :icon="Plus" @click="openApply">申请提现</el-button>
        <span class="staff-withdraw__balance">
          可提现金额：<strong>¥{{ formatMoney(withdrawableBalance) }}</strong>
        </span>
      </div>
    </el-card>

    <el-card shadow="never" class="staff-withdraw__main">
      <el-table v-loading="listLoading" :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="withdrawNo" label="提现单号" min-width="160" show-overflow-tooltip />
        <el-table-column label="提现金额" width="110" align="right">
          <template #default="{ row }">¥{{ formatMoney(row.amount) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="130" align="center">
          <template #default="{ row }">
            <el-tag :type="withdrawStatusTagType(row.status)" effect="light" size="small">
              {{ withdrawStatusLabel(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyAt" label="申请时间" width="170" />
        <el-table-column prop="auditAt" label="审核时间" width="170">
          <template #default="{ row }">{{ row.auditAt || '—' }}</template>
        </el-table-column>
        <el-table-column prop="auditRemark" label="备注" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ row.auditRemark || '—' }}</template>
        </el-table-column>
      </el-table>

      <div class="staff-withdraw__pagination">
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

    <el-dialog
      v-model="applyVisible"
      title="申请提现"
      width="480px"
      destroy-on-close
      @closed="resetApplyForm"
    >
      <p class="staff-withdraw__dialog-balance">
        可提现金额 <strong>¥{{ formatMoney(withdrawableBalance) }}</strong>
      </p>
      <el-form
        ref="applyFormRef"
        :model="applyForm"
        :rules="applyRules"
        label-width="88px"
        @submit.prevent
      >
        <el-form-item label="提现金额" prop="amount" required>
          <el-input-number
            v-model="applyForm.amount"
            :min="0.01"
            :max="withdrawableBalance"
            :precision="2"
            :step="10"
            controls-position="right"
            placeholder="请输入提现金额"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="applyForm.remark"
            type="textarea"
            :rows="2"
            placeholder="选填，如收款账号、开户行等"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="applyVisible = false">取消</el-button>
        <el-button type="primary" :loading="applySubmitting" @click="onConfirmApply">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.staff-withdraw__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.staff-withdraw__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.staff-withdraw__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.staff-withdraw__toolbar-card {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.staff-withdraw__toolbar-card :deep(.el-card__body) {
  padding: 14px 20px;
}

.staff-withdraw__toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.staff-withdraw__balance {
  font-size: 0.95rem;
  color: #606266;
}

.staff-withdraw__balance strong {
  color: #409eff;
  font-size: 1.05rem;
  font-weight: 600;
}

.staff-withdraw__main {
  border: none;
  border-radius: 4px;
}

.staff-withdraw__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.staff-withdraw__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.staff-withdraw__dialog-balance {
  margin: 0 0 20px;
  padding: 12px 16px;
  background: #ecf5ff;
  border-radius: 6px;
  font-size: 0.95rem;
  color: #606266;
}

.staff-withdraw__dialog-balance strong {
  color: #409eff;
  font-size: 1.1rem;
  font-weight: 600;
  margin-left: 4px;
}
</style>
