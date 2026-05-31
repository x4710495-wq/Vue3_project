<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import {
  providerCertFilterOptions,
  providerCertListLabel,
  providerCertTagType,
} from '@/data/serviceProvidersStore'
import { isApiError } from '@/api/http'
import { loadAdminCertRows, reviewServerCert } from '@/services/serversService'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const realNameDraft = ref('')
const phoneDraft = ref('')
const certStatusDraft = ref('')

const realNameApplied = ref('')
const phoneApplied = ref('')
const certStatusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const actionLoadingId = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const detailVisible = ref(false)
const detailRow = ref(null)

const certPreviewList = computed(() => {
  if (!detailRow.value) return []
  const r = detailRow.value
  return [r.idCardFront, r.qualificationCert].filter(Boolean)
})

const canApprove = computed(() => detailRow.value?.certStatus === 'pending')
const canReject = computed(() => detailRow.value?.certStatus === 'pending')

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminCertRows({
      realName: realNameApplied.value || undefined,
      phone: phoneApplied.value || undefined,
      status: certStatusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
    if (detailRow.value) {
      const fresh = tableData.value.find((r) => r.id === detailRow.value.id)
      detailRow.value = fresh ?? null
      if (!fresh) detailVisible.value = false
    }
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载认证列表失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  realNameApplied.value = realNameDraft.value.trim()
  phoneApplied.value = phoneDraft.value.trim()
  certStatusApplied.value = certStatusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  realNameDraft.value = ''
  phoneDraft.value = ''
  certStatusDraft.value = ''
  realNameApplied.value = ''
  phoneApplied.value = ''
  certStatusApplied.value = ''
  currentPage.value = 1
  reload()
}

function certImages(row) {
  return [row.idCardFront, row.qualificationCert].filter(Boolean)
}

function openDetail(row) {
  detailRow.value = { ...row }
  detailVisible.value = true
}

async function onApprove() {
  if (!detailRow.value || detailRow.value.certStatus !== 'pending') return
  try {
    await ElMessageBox.confirm(
      `确认通过「${detailRow.value.realName}」的实名认证？通过后可被指派订单。`,
      '通过认证',
      { type: 'success', confirmButtonText: '通过', cancelButtonText: '取消' },
    )
    actionLoadingId.value = detailRow.value.id
    await reviewServerCert(detailRow.value.id, 'approved')
    ElMessage.success('已通过实名认证')
    await reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    actionLoadingId.value = ''
  }
}

async function onReject() {
  if (!detailRow.value) return
  if (detailRow.value.certStatus === 'rejected') {
    ElMessage.warning('该认证申请已为拒绝状态')
    return
  }
  try {
    const { value } = await ElMessageBox.prompt('请输入未通过原因（选填）', '拒绝认证', {
      confirmButtonText: '拒绝',
      cancelButtonText: '取消',
      inputPlaceholder: '如：身份证照片不清晰',
    })
    actionLoadingId.value = detailRow.value.id
    await reviewServerCert(detailRow.value.id, 'rejected', value || '')
    ElMessage.success('已拒绝该认证申请')
    await reload()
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
  <div v-if="isAdmin" class="admin-provider-cert">
    <el-card shadow="never" class="admin-provider-cert__filter">
      <el-form inline class="admin-provider-cert__filter-form" label-width="80px">
        <el-form-item label="真实姓名">
          <el-input
            v-model="realNameDraft"
            placeholder="请输入真实姓名"
            clearable
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input
            v-model="phoneDraft"
            placeholder="请输入联系电话"
            clearable
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item label="认证状态">
          <el-select
            v-model="certStatusDraft"
            placeholder="请选择认证状态"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="opt in providerCertFilterOptions"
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

    <el-card shadow="never" class="admin-provider-cert__main">
      <el-table v-loading="listLoading" :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="id" label="申请ID" width="88" />
        <el-table-column prop="serverId" label="服务者ID" width="88" />
        <el-table-column prop="username" label="账号" width="110" show-overflow-tooltip />
        <el-table-column prop="realName" label="真实姓名" width="100" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="contactAddress" label="联系地址" min-width="180" show-overflow-tooltip />
        <el-table-column label="身份证正面" width="110" align="center">
          <template #default="{ row }">
            <el-image
              v-if="row.idCardFront"
              :src="row.idCardFront"
              :preview-src-list="certImages(row)"
              fit="cover"
              class="admin-provider-cert__thumb"
            />
            <span v-else>—</span>
          </template>
        </el-table-column>
        <el-table-column label="资格证书" width="110" align="center">
          <template #default="{ row }">
            <el-image
              v-if="row.qualificationCert"
              :src="row.qualificationCert"
              :preview-src-list="certImages(row)"
              :initial-index="row.idCardFront ? 1 : 0"
              fit="cover"
              class="admin-provider-cert__thumb"
            />
            <span v-else>—</span>
          </template>
        </el-table-column>
        <el-table-column prop="certRemark" label="审核备注" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">{{ row.certRemark || '—' }}</template>
        </el-table-column>
        <el-table-column label="认证状态" width="96" align="center">
          <template #default="{ row }">
            <el-tag :type="providerCertTagType(row.certStatus)" effect="light" size="small">
              {{ row.certStatusText || providerCertListLabel(row.certStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyAt" label="申请时间" width="170" />
        <el-table-column label="操作" width="72" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" title="查看" @click="openDetail(row)" />
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-provider-cert__pagination">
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
      v-model="detailVisible"
      title="认证详情"
      width="640px"
      destroy-on-close
      class="admin-provider-cert__dialog"
    >
      <template v-if="detailRow">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="申请ID">{{ detailRow.id }}</el-descriptions-item>
          <el-descriptions-item label="服务者ID">{{ detailRow.serverId || '—' }}</el-descriptions-item>
          <el-descriptions-item label="账号">{{ detailRow.username || detailRow.providerName }}</el-descriptions-item>
          <el-descriptions-item label="真实姓名">{{ detailRow.realName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ detailRow.phone }}</el-descriptions-item>
          <el-descriptions-item label="认证状态">
            <el-tag :type="providerCertTagType(detailRow.certStatus)" effect="light" size="small">
              {{ detailRow.certStatusText || providerCertListLabel(detailRow.certStatus) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="联系地址" :span="2">
            {{ detailRow.contactAddress || '—' }}
          </el-descriptions-item>
          <el-descriptions-item label="审核备注" :span="2">
            {{ detailRow.certRemark || '—' }}
          </el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ detailRow.applyAt || '—' }}</el-descriptions-item>
          <el-descriptions-item label="审核时间">{{ detailRow.auditAt || '—' }}</el-descriptions-item>
        </el-descriptions>

        <div class="admin-provider-cert__detail-imgs">
          <div class="admin-provider-cert__detail-img-block">
            <p class="admin-provider-cert__img-label">身份证正面</p>
            <el-image
              v-if="detailRow.idCardFront"
              :src="detailRow.idCardFront"
              :preview-src-list="certPreviewList"
              fit="contain"
              class="admin-provider-cert__detail-img"
            />
            <span v-else class="admin-provider-cert__no-img">未上传</span>
          </div>
          <div class="admin-provider-cert__detail-img-block">
            <p class="admin-provider-cert__img-label">资格证书</p>
            <el-image
              v-if="detailRow.qualificationCert"
              :src="detailRow.qualificationCert"
              :preview-src-list="certPreviewList"
              :initial-index="detailRow.idCardFront ? 1 : 0"
              fit="contain"
              class="admin-provider-cert__detail-img"
            />
            <span v-else class="admin-provider-cert__no-img">未上传</span>
          </div>
        </div>
      </template>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="canReject"
          type="danger"
          plain
          :loading="actionLoadingId === detailRow?.id"
          @click="onReject"
        >
          拒绝
        </el-button>
        <el-button
          v-if="canApprove"
          type="primary"
          :loading="actionLoadingId === detailRow?.id"
          @click="onApprove"
        >
          通过
        </el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="服务者认证管理仅管理员可操作。" />
</template>

<style scoped>
.admin-provider-cert__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-provider-cert__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-provider-cert__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-provider-cert__main {
  border: none;
  border-radius: 4px;
}

.admin-provider-cert__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-provider-cert__thumb {
  width: 72px;
  height: 48px;
  border-radius: 4px;
  cursor: pointer;
}

.admin-provider-cert__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-provider-cert__detail-imgs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-top: 20px;
}

.admin-provider-cert__detail-img-block {
  text-align: center;
}

.admin-provider-cert__img-label {
  margin: 0 0 8px;
  font-size: 0.85rem;
  color: #606266;
}

.admin-provider-cert__detail-img {
  width: 100%;
  height: 160px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fafafa;
}

.admin-provider-cert__no-img {
  color: #c0c4cc;
  font-size: 0.875rem;
}
</style>
