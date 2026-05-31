<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Check, Close, Wallet } from '@element-plus/icons-vue'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import { apiUploadAdminAvatar } from '@/services/authAdmin'
import {
  auditWithdrawByAdmin,
  confirmWithdrawPayment,
  loadAdminWithdrawsPage,
  withdrawStatusLabel,
  withdrawStatusOptions,
  withdrawStatusTagType,
} from '@/data/withdrawsStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const withdrawNoDraft = ref('')
const realNameDraft = ref('')
const phoneDraft = ref('')
const statusDraft = ref('')

const withdrawNoApplied = ref('')
const realNameApplied = ref('')
const phoneApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const actionLoadingId = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const payVisible = ref(false)
const payRow = ref(null)
const payEvidenceUrl = ref('')
const payUploading = ref(false)
const paySubmitting = ref(false)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminWithdrawsPage({
      withdrawNo: withdrawNoApplied.value || undefined,
      realName: realNameApplied.value || undefined,
      phone: phoneApplied.value || undefined,
      status: statusApplied.value || '',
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

function formatMoney(n) {
  return Number(n).toFixed(2)
}

function canAudit(row) {
  return row.status === 0
}

function canPay(row) {
  return row.status === 1
}

function onSearch() {
  withdrawNoApplied.value = withdrawNoDraft.value.trim()
  realNameApplied.value = realNameDraft.value.trim()
  phoneApplied.value = phoneDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  withdrawNoDraft.value = ''
  realNameDraft.value = ''
  phoneDraft.value = ''
  statusDraft.value = ''
  withdrawNoApplied.value = ''
  realNameApplied.value = ''
  phoneApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

async function onApprove(row) {
  if (!canAudit(row)) return
  try {
    await ElMessageBox.confirm(
      `确认通过「${row.realName || row.providerName}」的提现申请（¥${formatMoney(row.amount)}）？通过后需线下打款并确认。`,
      '审核通过',
      { type: 'success', confirmButtonText: '通过', cancelButtonText: '取消' },
    )
    actionLoadingId.value = row.id
    await auditWithdrawByAdmin(row.id, { approved: true })
    ElMessage.success('审核通过，请尽快完成打款')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    actionLoadingId.value = ''
  }
}

async function onReject(row) {
  if (!canAudit(row)) return
  try {
    const { value } = await ElMessageBox.prompt('请输入拒绝原因（选填）', '拒绝提现', {
      confirmButtonText: '拒绝',
      cancelButtonText: '取消',
      inputPlaceholder: '如：账户信息有误',
    })
    actionLoadingId.value = row.id
    await auditWithdrawByAdmin(row.id, {
      approved: false,
      auditRemark: value || '',
    })
    ElMessage.success('已拒绝')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    actionLoadingId.value = ''
  }
}

function openPayDialog(row) {
  if (!canPay(row)) return
  payRow.value = row
  payEvidenceUrl.value = ''
  payVisible.value = true
}

async function onEvidenceChange(uploadFile) {
  const raw = uploadFile?.raw
  if (!raw) return
  payUploading.value = true
  try {
    const url = await apiUploadAdminAvatar(raw)
    payEvidenceUrl.value = url || ''
    ElMessage.success('凭证上传成功')
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '上传失败')
  } finally {
    payUploading.value = false
  }
}

async function onConfirmPay() {
  if (!payRow.value) return
  paySubmitting.value = true
  try {
    await confirmWithdrawPayment(payRow.value.id, {
      paymentEvidence: payEvidenceUrl.value || undefined,
    })
    ElMessage.success('打款确认成功')
    payVisible.value = false
    reload()
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '打款确认失败')
  } finally {
    paySubmitting.value = false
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
  <div v-if="isAdmin" class="admin-withdraw">
    <el-card shadow="never" class="admin-withdraw__filter">
      <el-form inline class="admin-withdraw__filter-form" label-width="72px">
        <el-form-item label="提现单号">
          <el-input
            v-model="withdrawNoDraft"
            placeholder="提现单号"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input
            v-model="realNameDraft"
            placeholder="服务者姓名"
            clearable
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="电话">
          <el-input
            v-model="phoneDraft"
            placeholder="手机号"
            clearable
            style="width: 140px"
          />
        </el-form-item>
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

    <el-card shadow="never" class="admin-withdraw__main">
      <el-table
        v-loading="listLoading"
        :data="tableData"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="withdrawNo" label="提现单号" min-width="160" show-overflow-tooltip />
        <el-table-column prop="realName" label="服务者" width="100" />
        <el-table-column prop="phone" label="电话" width="120" />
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
        <el-table-column prop="auditByName" label="审核人" width="90">
          <template #default="{ row }">{{ row.auditByName || '—' }}</template>
        </el-table-column>
        <el-table-column prop="auditRemark" label="备注" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ row.auditRemark || '—' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <template v-if="canAudit(row)">
              <el-button
                link
                type="success"
                :icon="Check"
                title="通过"
                :loading="actionLoadingId === row.id"
                @click="onApprove(row)"
              />
              <el-button
                link
                type="danger"
                :icon="Close"
                title="拒绝"
                :disabled="actionLoadingId === row.id"
                @click="onReject(row)"
              />
            </template>
            <el-button
              v-else-if="canPay(row)"
              link
              type="primary"
              :icon="Wallet"
              title="确认打款"
              @click="openPayDialog(row)"
            >
              打款
            </el-button>
            <span v-else class="admin-withdraw__done">—</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-withdraw__pagination">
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

    <el-dialog v-model="payVisible" title="确认打款" width="440px" destroy-on-close>
      <p v-if="payRow" class="admin-withdraw__pay-hint">
        提现单号 <strong>{{ payRow.withdrawNo }}</strong>，金额
        <strong>¥{{ formatMoney(payRow.amount) }}</strong>
      </p>
      <el-form label-width="88px">
        <el-form-item label="打款凭证">
          <el-upload
            :auto-upload="false"
            :show-file-list="false"
            accept="image/*"
            :disabled="payUploading"
            @change="onEvidenceChange"
          >
            <el-button :loading="payUploading">上传凭证（选填）</el-button>
          </el-upload>
          <p v-if="payEvidenceUrl" class="admin-withdraw__evidence-ok">已上传凭证</p>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="payVisible = false">取消</el-button>
        <el-button type="primary" :loading="paySubmitting" @click="onConfirmPay">
          确认已打款
        </el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="提现记录仅管理员可查看与审核。" />
</template>

<style scoped>
.admin-withdraw__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-withdraw__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-withdraw__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-withdraw__main {
  border: none;
  border-radius: 4px;
}

.admin-withdraw__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-withdraw__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-withdraw__done {
  color: #c0c4cc;
}

.admin-withdraw__pay-hint {
  margin: 0 0 16px;
  color: #606266;
  line-height: 1.6;
}

.admin-withdraw__pay-hint strong {
  color: #303133;
}

.admin-withdraw__evidence-ok {
  margin: 8px 0 0;
  font-size: 0.85rem;
  color: #67c23a;
}
</style>
