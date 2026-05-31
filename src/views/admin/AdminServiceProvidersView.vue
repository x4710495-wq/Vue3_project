<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Edit, Delete } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import {
  providerCertLabel,
  providerCertOptions,
  providerStatusLabel,
  providerStatusOptions,
} from '@/data/serviceProvidersStore'
import { loadServersPage, removeServers, saveServerFromAdmin } from '@/services/serversService'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const realNameDraft = ref('')
const phoneDraft = ref('')
const emailDraft = ref('')
const statusDraft = ref('')

const realNameApplied = ref('')
const phoneApplied = ref('')
const emailApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const formRef = ref()

const form = reactive({
  id: '',
  username: '',
  nickname: '',
  phone: '',
  email: '',
  avatar: '',
  balance: 0,
  rating: 0,
  status: 'active',
  certStatus: 'pending',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入11位手机号', trigger: 'blur' },
  ],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  certStatus: [{ required: true, message: '请选择认证状态', trigger: 'change' }],
}

const pagedList = computed(() => tableData.value)

const canBatchEdit = computed(() => selectedRows.value.length === 1)
const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function reload() {
  listLoading.value = true
  try {
    const data = await loadServersPage({
      realName: realNameApplied.value || undefined,
      phone: phoneApplied.value || undefined,
      email: emailApplied.value || undefined,
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载服务者列表失败')
  } finally {
    listLoading.value = false
  }
}

function formatMoney(n) {
  return Number(n).toFixed(2)
}

function onSearch() {
  realNameApplied.value = realNameDraft.value.trim()
  phoneApplied.value = phoneDraft.value.trim()
  emailApplied.value = emailDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  realNameDraft.value = ''
  phoneDraft.value = ''
  emailDraft.value = ''
  statusDraft.value = ''
  realNameApplied.value = ''
  phoneApplied.value = ''
  emailApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

function onSelectionChange(rows) {
  selectedRows.value = rows
}

function resetForm() {
  form.id = ''
  form.username = ''
  form.nickname = ''
  form.phone = ''
  form.email = ''
  form.avatar = ''
  form.balance = 0
  form.rating = 0
  form.status = 'active'
  form.certStatus = 'pending'
}

function openEdit(row) {
  form.id = row.id
  form.username = row.username
  form.nickname = row.nickname
  form.phone = row.phone
  form.email = row.email
  form.avatar = row.avatar
  form.balance = row.balance
  form.rating = row.rating
  form.status = row.status
  form.certStatus = row.certStatus
  dialogVisible.value = true
}

function onBatchEdit() {
  if (selectedRows.value.length === 1) openEdit(selectedRows.value[0])
}

async function onBatchDelete() {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 位服务者吗？`,
      '提示',
      { type: 'warning' },
    )
    await removeServers(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    await reload()
  } catch {
    /* 取消 */
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除服务者「${row.nickname}」吗？`, '提示', { type: 'warning' })
    await removeServers([row.id])
    ElMessage.success('删除成功')
    await reload()
  } catch {
    /* 取消 */
  }
}

function beforeAvatarUpload(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('图片不超过 2MB')
    return false
  }
  const reader = new FileReader()
  reader.onload = () => {
    form.avatar = typeof reader.result === 'string' ? reader.result : ''
  }
  reader.readAsDataURL(file)
  return false
}

async function onDialogSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    await saveServerFromAdmin(form.id, {
      nickname: form.nickname,
      phone: form.phone,
      email: form.email,
      rating: form.rating,
      status: form.status,
      certStatus: form.certStatus,
    })
    ElMessage.success('修改成功')
    dialogVisible.value = false
    await reload()
  } catch (e) {
    if (isApiError(e)) ElMessage.error(e.message)
    else ElMessage.error('保存失败')
  }
}

watch([currentPage, pageSize], () => {
  reload()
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
  <div v-if="isAdmin" class="admin-providers">
    <el-card shadow="never" class="admin-providers__filter">
      <el-form inline class="admin-providers__filter-form" label-width="72px">
        <el-form-item label="姓名">
          <el-input v-model="realNameDraft" placeholder="真实姓名" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="phoneDraft" placeholder="请输入手机号" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="emailDraft" placeholder="请输入邮箱" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="请选择状态" clearable style="width: 130px">
            <el-option
              v-for="opt in providerStatusOptions"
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

    <el-card shadow="never" class="admin-providers__main">
      <div class="admin-providers__toolbar">
        <el-button type="success" plain :icon="Edit" :disabled="!canBatchEdit" @click="onBatchEdit">
          修改
        </el-button>
        <el-button type="danger" plain :icon="Delete" :disabled="!canBatchDelete" @click="onBatchDelete">
          删除
        </el-button>
      </div>

      <el-table
        v-loading="listLoading"
        :data="pagedList"
        stripe
        border
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column prop="adminId" label="ID" min-width="200" show-overflow-tooltip />
        <el-table-column prop="username" label="用户名" width="100" />
        <el-table-column prop="nickname" label="昵称" width="100" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
        <el-table-column label="头像" width="80" align="center">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatar || undefined">{{ row.nickname.slice(0, 1) }}</el-avatar>
          </template>
        </el-table-column>
        <el-table-column label="账户余额" width="110" align="right">
          <template #default="{ row }">{{ formatMoney(row.balance) }}</template>
        </el-table-column>
        <el-table-column prop="serviceCount" label="服务次数" width="96" align="center" />
        <el-table-column label="评分" width="150">
          <template #default="{ row }">
            <el-rate :model-value="row.rating" disabled show-score allow-half />
          </template>
        </el-table-column>
        <el-table-column label="认证" width="88" align="center">
          <template #default="{ row }">
            <el-tag
              :type="row.certStatus === 'approved' ? 'success' : row.certStatus === 'rejected' ? 'danger' : 'warning'"
              effect="light"
              size="small"
            >
              {{ providerCertLabel(row.certStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <span :class="row.status === 'active' ? 'admin-providers__on' : 'admin-providers__off'">
              {{ providerStatusLabel(row.status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)" />
            <el-button link type="danger" :icon="Delete" @click="onRowDelete(row)" />
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-providers__pagination">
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
      v-model="dialogVisible"
      title="修改家政服务者"
      width="560px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            disabled
            maxlength="32"
          />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入昵称" maxlength="32" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="头像">
          <div class="admin-providers__avatar-field">
            <el-avatar :size="64" :src="form.avatar || undefined">{{ form.nickname.slice(0, 1) }}</el-avatar>
            <el-upload :show-file-list="false" :before-upload="beforeAvatarUpload" accept="image/*">
              <el-button size="small">上传头像</el-button>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="账户余额">
          <el-input-number
            v-model="form.balance"
            :min="0"
            :precision="2"
            controls-position="right"
            style="width: 100%"
            disabled
          />
        </el-form-item>
        <el-form-item label="评分">
          <el-rate v-model="form.rating" allow-half show-score />
        </el-form-item>
        <el-form-item label="实名认证" prop="certStatus">
          <el-select v-model="form.certStatus" style="width: 100%">
            <el-option
              v-for="opt in providerCertOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <p class="admin-providers__hint">仅「已认证」且「启用」的服务者可被指派订单</p>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="onDialogSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="家政服务者管理仅管理员可操作。" />
</template>

<style scoped>
.admin-providers__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-providers__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-providers__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-providers__main {
  border: none;
  border-radius: 4px;
}

.admin-providers__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-providers__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-providers__on {
  color: #67c23a;
  font-weight: 500;
}

.admin-providers__off {
  color: #909399;
}

.admin-providers__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-providers__avatar-field {
  display: flex;
  align-items: center;
  gap: 16px;
}

.admin-providers__hint {
  margin: 8px 0 0;
  font-size: 0.8rem;
  color: #909399;
  line-height: 1.5;
}
</style>
