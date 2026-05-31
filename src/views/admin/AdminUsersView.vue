<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import { apiUploadAdminAvatar } from '@/services/authAdmin'
import {
  createUserFromAdmin,
  loadUsersPage,
  removeUsers,
  saveUserFromAdmin,
} from '@/services/usersAdminService'
import { userStatusLabel, userStatusOptions } from '@/data/platformUsersStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const usernameDraft = ref('')
const emailDraft = ref('')
const statusDraft = ref('')

const usernameApplied = ref('')
const emailApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const avatarUploading = ref(false)

const dialogVisible = ref(false)
const dialogMode = ref('add')
const formRef = ref()

const form = reactive({
  id: '',
  username: '',
  password: '',
  nickname: '',
  phone: '',
  email: '',
  avatar: '',
  balance: 0,
  status: 'active',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    {
      validator: (_rule, value, callback) => {
        if (dialogMode.value === 'add' && !String(value || '').trim()) {
          callback(new Error('请输入密码'))
          return
        }
        callback()
      },
      trigger: 'blur',
    },
  ],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

const pagedList = computed(() => tableData.value)

const canBatchEdit = computed(() => selectedRows.value.length === 1)
const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function reload() {
  listLoading.value = true
  try {
    const data = await loadUsersPage({
      username: usernameApplied.value || undefined,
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
    ElMessage.error(isApiError(e) ? e.message : '加载用户列表失败')
  } finally {
    listLoading.value = false
  }
}

function formatMoney(n) {
  return Number(n).toFixed(2)
}

function onSearch() {
  usernameApplied.value = usernameDraft.value.trim()
  emailApplied.value = emailDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  usernameDraft.value = ''
  emailDraft.value = ''
  statusDraft.value = ''
  usernameApplied.value = ''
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
  form.password = ''
  form.nickname = ''
  form.phone = ''
  form.email = ''
  form.avatar = ''
  form.balance = 0
  form.status = 'active'
}

function openAdd() {
  dialogMode.value = 'add'
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  form.id = row.id
  form.username = row.username
  form.password = ''
  form.nickname = row.nickname
  form.phone = row.phone
  form.email = row.email
  form.avatar = row.avatar
  form.balance = row.balance
  form.status = row.status
  dialogVisible.value = true
}

function onBatchEdit() {
  if (selectedRows.value.length === 1) openEdit(selectedRows.value[0])
}

async function onBatchDelete() {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 位用户吗？`,
      '提示',
      { type: 'warning' },
    )
    await removeUsers(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    await reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除用户「${row.username}」吗？`, '提示', { type: 'warning' })
    await removeUsers([row.id])
    ElMessage.success('删除成功')
    await reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function beforeAvatarUpload(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('图片不超过 2MB')
    return false
  }
  avatarUploading.value = true
  try {
    form.avatar = await apiUploadAdminAvatar(file)
  } catch (err) {
    ElMessage.error(err instanceof Error ? err.message : '上传失败')
  } finally {
    avatarUploading.value = false
  }
  return false
}

async function onDialogSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    if (form.avatar.startsWith('data:')) {
      ElMessage.warning('请等待头像上传完成')
      return
    }
    if (dialogMode.value === 'add') {
      await createUserFromAdmin({
        username: form.username.trim(),
        password: form.password,
        email: form.email.trim() || undefined,
        avatar: form.avatar || undefined,
      })
      ElMessage.success('新增成功')
    } else {
      const patch = {
        email: form.email.trim(),
        avatar: form.avatar || undefined,
        status: form.status,
      }
      if (form.password.trim()) patch.password = form.password.trim()
      await saveUserFromAdmin(form.id, patch)
      ElMessage.success('修改成功')
    }
    dialogVisible.value = false
    await reload()
  } catch (e) {
    if (isApiError(e)) ElMessage.error(e.message)
    else if (e) ElMessage.error('保存失败')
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
  <div v-if="isAdmin" class="admin-users">
    <el-card shadow="never" class="admin-users__filter">
      <el-form inline class="admin-users__filter-form" label-width="56px">
        <el-form-item label="用户名">
          <el-input v-model="usernameDraft" placeholder="请输入用户名" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="emailDraft" placeholder="请输入邮箱" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="请选择状态" clearable style="width: 130px">
            <el-option
              v-for="opt in userStatusOptions"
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

    <el-card shadow="never" class="admin-users__main">
      <div class="admin-users__toolbar">
        <el-button type="primary" :icon="Plus" @click="openAdd">新增</el-button>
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
        <el-table-column prop="adminId" label="ID" width="80" align="center" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ row.email || '—' }}</template>
        </el-table-column>
        <el-table-column label="余额" width="100" align="right">
          <template #default="{ row }">{{ formatMoney(row.balance) }}</template>
        </el-table-column>
        <el-table-column label="头像" width="80" align="center">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatar || undefined">{{ row.username.slice(0, 1) }}</el-avatar>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <span :class="row.status === 'active' ? 'admin-users__on' : 'admin-users__off'">
              {{ userStatusLabel(row.status) }}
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

      <div class="admin-users__pagination">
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
      :title="dialogMode === 'add' ? '新增用户' : '修改用户'"
      width="520px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            :disabled="dialogMode === 'edit'"
            maxlength="32"
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            :placeholder="dialogMode === 'edit' ? '留空则不修改' : '请输入密码'"
            show-password
            maxlength="32"
          />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item v-if="dialogMode === 'edit'" label="余额">
          <el-input-number
            v-model="form.balance"
            :min="0"
            :precision="2"
            controls-position="right"
            style="width: 100%"
            disabled
          />
          <p class="admin-users__hint">余额由后端账户维护，此处仅展示</p>
        </el-form-item>
        <el-form-item label="头像">
          <div class="admin-users__avatar-field">
            <el-avatar :size="64" :src="form.avatar || undefined">
              {{ (form.username || '用').slice(0, 1) }}
            </el-avatar>
            <el-upload
              :show-file-list="false"
              :before-upload="beforeAvatarUpload"
              :disabled="avatarUploading"
              accept="image/*"
            >
              <el-button size="small" :loading="avatarUploading">上传头像</el-button>
            </el-upload>
          </div>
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

  <el-result v-else icon="warning" title="暂无权限" sub-title="用户管理仅管理员可操作。" />
</template>

<style scoped>
.admin-users__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-users__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-users__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-users__main {
  border: none;
  border-radius: 4px;
}

.admin-users__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-users__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-users__on {
  color: #67c23a;
  font-weight: 500;
}

.admin-users__off {
  color: #909399;
}

.admin-users__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-users__avatar-field {
  display: flex;
  align-items: center;
  gap: 16px;
}

.admin-users__hint {
  margin: 6px 0 0;
  font-size: 0.8rem;
  color: #909399;
}
</style>
