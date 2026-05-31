<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getAdminUser, isCurrentSuperAdmin } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import { apiUploadAdminAvatar } from '@/services/authAdmin'
import {
  createAdmin,
  loadAdminsPage,
  removeAdmins,
  saveAdminFromSuper,
} from '@/services/adminsService'
import { managerRoleLabel } from '@/utils/adminMapper'

const router = useRouter()
const session = computed(() => getAdminUser())
const canManage = computed(() => isCurrentSuperAdmin())

const usernameDraft = ref('')
const realNameDraft = ref('')
const roleDraft = ref('')
const statusDraft = ref('')

const usernameApplied = ref('')
const realNameApplied = ref('')
const roleApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const dialogMode = ref('add')
const formRef = ref()
const avatarUploading = ref(false)

const form = reactive({
  id: '',
  username: '',
  password: '',
  nickname: '',
  avatar: '',
  role: 2,
})

const roleOptions = [
  { value: 1, label: '超级管理员' },
  { value: 2, label: '普通管理员' },
]

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'active', label: '正常' },
  { value: 'inactive', label: '禁用' },
]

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
  nickname: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

const pagedList = computed(() => tableData.value)

const canBatchEdit = computed(() => canManage.value && selectedRows.value.length === 1)
const canBatchDelete = computed(
  () =>
    canManage.value &&
    selectedRows.value.length > 0 &&
    selectedRows.value.every((r) => !r.isSuperAdmin),
)

async function reload() {
  listLoading.value = true
  try {
    const data = await loadAdminsPage({
      username: usernameApplied.value || undefined,
      realName: realNameApplied.value || undefined,
      role: roleApplied.value === '' ? '' : Number(roleApplied.value),
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载管理员列表失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  usernameApplied.value = usernameDraft.value.trim()
  realNameApplied.value = realNameDraft.value.trim()
  roleApplied.value = roleDraft.value
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  usernameDraft.value = ''
  realNameDraft.value = ''
  roleDraft.value = ''
  statusDraft.value = ''
  usernameApplied.value = ''
  realNameApplied.value = ''
  roleApplied.value = ''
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
  form.avatar = ''
  form.role = 2
}

function openAdd() {
  if (!canManage.value) return
  dialogMode.value = 'add'
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  if (!canManage.value) return
  dialogMode.value = 'edit'
  form.id = row.id
  form.username = row.username
  form.password = ''
  form.nickname = row.nickname
  form.avatar = row.avatar
  form.role = row.role === 1 ? 1 : 2
  dialogVisible.value = true
}

function onBatchEdit() {
  if (selectedRows.value.length === 1) openEdit(selectedRows.value[0])
}

async function onBatchDelete() {
  if (!canManage.value) return
  const ids = selectedRows.value.filter((r) => !r.isSuperAdmin).map((r) => r.id)
  if (!ids.length) {
    ElMessage.warning('超级管理员不可删除')
    return
  }
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${ids.length} 位管理员吗？`, '提示', {
      type: 'warning',
    })
    await removeAdmins(ids)
    ElMessage.success('删除成功')
    selectedRows.value = []
    await reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  if (!canManage.value || row.isSuperAdmin) {
    ElMessage.warning('超级管理员不可删除')
    return
  }
  try {
    await ElMessageBox.confirm(`确定删除管理员「${row.nickname}」吗？`, '提示', { type: 'warning' })
    await removeAdmins([row.id])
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
  if (session.value?.useApi) {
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
  const reader = new FileReader()
  reader.onload = () => {
    form.avatar = typeof reader.result === 'string' ? reader.result : ''
  }
  reader.readAsDataURL(file)
  return false
}

async function onDialogSubmit() {
  if (!canManage.value || !formRef.value) return
  try {
    await formRef.value.validate()
    let avatar = form.avatar
    if (avatar.startsWith('data:')) {
      ElMessage.warning('请等待头像上传完成')
      return
    }

    if (dialogMode.value === 'add') {
      await createAdmin({
        username: form.username.trim(),
        password: form.password,
        realName: form.nickname.trim(),
        avatar: avatar || undefined,
        role: form.role,
      })
      ElMessage.success('新增成功')
    } else {
      const patch = {
        realName: form.nickname.trim(),
        avatar: avatar || undefined,
        role: form.role,
      }
      if (form.password.trim()) patch.password = form.password.trim()
      await saveAdminFromSuper(form.id, patch)
      ElMessage.success('修改成功')
    }
    dialogVisible.value = false
    await reload()
  } catch (e) {
    if (isApiError(e)) ElMessage.error(e.message)
    else ElMessage.error('保存失败')
  }
}

watch([currentPage, pageSize], () => {
  if (session.value?.role === 'admin') reload()
})

watch(
  session,
  (user) => {
    if (user && user.role === 'staff') {
      router.replace({ name: 'admin-dashboard' })
    }
  },
  { immediate: true },
)

watch(
  () => session.value?.role,
  (role) => {
    if (role === 'admin') reload()
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="session?.role === 'admin'" class="admin-managers">
    <el-alert
      v-if="!canManage"
      type="info"
      :closable="false"
      show-icon
      class="admin-managers__alert"
      title="当前为只读模式"
      description="仅超级管理员可新增、修改或删除管理员信息。"
    />

    <el-card shadow="never" class="admin-managers__filter">
      <el-form inline class="admin-managers__filter-form" label-width="72px">
        <el-form-item label="用户名">
          <el-input
            v-model="usernameDraft"
            placeholder="请输入用户名"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="realNameDraft" placeholder="真实姓名" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="roleDraft" placeholder="全部" clearable style="width: 140px">
            <el-option
              v-for="opt in roleOptions"
              :key="opt.value"
              :label="opt.label"
              :value="String(opt.value)"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in statusOptions.filter((o) => o.value !== '')"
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

    <el-card shadow="never" class="admin-managers__main">
      <div v-if="canManage" class="admin-managers__toolbar">
        <el-button type="primary" :icon="Plus" @click="openAdd">新增</el-button>
        <el-button type="success" plain :icon="Edit" :disabled="!canBatchEdit" @click="onBatchEdit">
          修改
        </el-button>
        <el-button
          type="danger"
          plain
          :icon="Delete"
          :disabled="!canBatchDelete"
          @click="onBatchDelete"
        >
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
        <el-table-column v-if="canManage" type="selection" width="48" align="center" />
        <el-table-column prop="adminId" label="ID" width="80" align="center" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="nickname" label="姓名" width="120" />
        <el-table-column label="角色" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isSuperAdmin ? 'danger' : 'info'" effect="light" size="small">
              {{ managerRoleLabel(row.role === 1 ? 1 : 2) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="头像" width="80" align="center">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatar || undefined">{{ row.nickname.slice(0, 1) }}</el-avatar>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <span :class="row.status === 1 ? 'admin-managers__on' : 'admin-managers__off'">
              {{ row.status === 1 ? '正常' : '禁用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginAt" label="最后登录" min-width="160" show-overflow-tooltip />
        <el-table-column v-if="canManage" label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)" />
            <el-button
              link
              type="danger"
              :icon="Delete"
              :disabled="row.isSuperAdmin"
              @click="onRowDelete(row)"
            />
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-managers__pagination">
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
      :title="dialogMode === 'add' ? '添加管理员' : '修改管理员'"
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
            :placeholder="dialogMode === 'edit' ? '留空则不修改密码' : '请输入密码'"
            show-password
            maxlength="32"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入真实姓名" maxlength="32" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width: 100%" :disabled="dialogMode === 'edit' && form.role === 1">
            <el-option
              v-for="opt in roleOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="头像">
          <div class="admin-managers__avatar-field">
            <el-upload
              class="admin-managers__avatar-upload"
              :show-file-list="false"
              :before-upload="beforeAvatarUpload"
              :disabled="avatarUploading"
              accept="image/*"
            >
              <div v-if="form.avatar" class="admin-managers__avatar-preview-wrap">
                <el-avatar :size="80" :src="form.avatar" />
              </div>
              <div v-else class="admin-managers__avatar-placeholder">
                <span class="admin-managers__avatar-plus">+</span>
                <span class="admin-managers__avatar-tip">点击上传图片</span>
              </div>
            </el-upload>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="avatarUploading" @click="onDialogSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="管理员管理仅后台管理员可访问。" />
</template>

<style scoped>
.admin-managers__alert {
  margin-bottom: 16px;
}

.admin-managers__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-managers__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-managers__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-managers__main {
  border: none;
  border-radius: 4px;
}

.admin-managers__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-managers__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-managers__on {
  color: #67c23a;
  font-weight: 500;
}

.admin-managers__off {
  color: #909399;
}

.admin-managers__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-managers__avatar-field {
  width: 100%;
}

.admin-managers__avatar-upload :deep(.el-upload) {
  display: block;
}

.admin-managers__avatar-placeholder {
  width: 120px;
  height: 120px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #fafafa;
  cursor: pointer;
}

.admin-managers__avatar-placeholder:hover {
  border-color: #409eff;
}

.admin-managers__avatar-plus {
  font-size: 1.75rem;
  color: #c0c4cc;
  line-height: 1;
}

.admin-managers__avatar-tip {
  font-size: 0.75rem;
  color: #909399;
  line-height: 1.3;
}

.admin-managers__avatar-preview-wrap {
  cursor: pointer;
}
</style>
