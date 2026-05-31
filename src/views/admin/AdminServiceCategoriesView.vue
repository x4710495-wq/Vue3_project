<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import { apiUploadAdminAvatar } from '@/services/authAdmin'
import {
  createCategoryFromAdmin,
  loadCategoriesPage,
  removeCategories,
  saveCategoryFromAdmin,
} from '@/services/categoriesAdminService'
import { categoryStatusLabel, categoryStatusOptions } from '@/data/serviceCategoriesStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const nameDraft = ref('')
const statusDraft = ref('')
const nameApplied = ref('')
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
const iconUploading = ref(false)

const form = reactive({
  id: '',
  name: '',
  icon: '',
  sortOrder: 1,
  status: 'enabled',
})

const rules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  sortOrder: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

const pagedList = computed(() => tableData.value)
const canBatchEdit = computed(() => selectedRows.value.length === 1)
const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadCategoriesPage({
      name: nameApplied.value || undefined,
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载分类列表失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  nameApplied.value = nameDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  nameDraft.value = ''
  statusDraft.value = ''
  nameApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

function onSelectionChange(rows) {
  selectedRows.value = rows
}

function resetForm() {
  form.id = ''
  form.name = ''
  form.icon = ''
  form.sortOrder = (total.value || tableData.value.length) + 1
  form.status = 'enabled'
}

function openAdd() {
  dialogMode.value = 'add'
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  form.id = row.id
  form.name = row.name
  form.icon = row.icon || ''
  form.sortOrder = row.sortOrder
  form.status = row.status
  dialogVisible.value = true
}

function onBatchEdit() {
  if (selectedRows.value.length !== 1) return
  openEdit(selectedRows.value[0])
}

async function onBatchDelete() {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 条分类吗？`,
      '提示',
      { type: 'warning' },
    )
    await removeCategories(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除分类「${row.name}」吗？`, '提示', { type: 'warning' })
    await removeCategories([row.id])
    ElMessage.success('删除成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function beforeIconUpload(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片不超过 5MB')
    return false
  }
  iconUploading.value = true
  try {
    form.icon = await apiUploadAdminAvatar(file)
    ElMessage.success('图标上传成功')
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '图标上传失败')
  } finally {
    iconUploading.value = false
  }
  return false
}

async function onDialogSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    const payload = {
      name: form.name,
      icon: form.icon,
      sortOrder: form.sortOrder,
      status: form.status,
    }
    if (dialogMode.value === 'add') {
      await createCategoryFromAdmin(payload)
      ElMessage.success('新增成功')
    } else {
      await saveCategoryFromAdmin(form.id, payload)
      ElMessage.success('修改成功')
    }
    dialogVisible.value = false
    reload()
  } catch (e) {
    if (e && typeof e === 'object' && !isApiError(e)) return
    if (isApiError(e)) ElMessage.error(e.message)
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

onMounted(() => {
  if (isAdmin.value) reload()
})
</script>

<template>
  <div v-if="isAdmin" class="admin-categories">
    <el-card shadow="never" class="admin-categories__filter">
      <el-form inline class="admin-categories__filter-form">
        <el-form-item label="分类名称">
          <el-input v-model="nameDraft" placeholder="请输入分类名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="请选择状态" clearable style="width: 160px">
            <el-option
              v-for="opt in categoryStatusOptions"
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

    <el-card shadow="never" class="admin-categories__main">
      <div class="admin-categories__toolbar">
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
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="分类名称" min-width="120" />
        <el-table-column label="图标" width="88" align="center">
          <template #default="{ row }">
            <el-image v-if="row.icon" :src="row.icon" class="admin-categories__icon" fit="cover" />
            <span v-else class="admin-categories__icon-placeholder">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <span
              :class="
                row.status === 'enabled'
                  ? 'admin-categories__status--on'
                  : 'admin-categories__status--off'
              "
            >
              {{ categoryStatusLabel(row.status) }}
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

      <div class="admin-categories__pagination">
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
      :title="dialogMode === 'add' ? '新增服务分类' : '修改服务分类'"
      width="520px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" maxlength="32" />
        </el-form-item>
        <el-form-item label="图标">
          <div class="admin-categories__icon-field">
            <el-image
              v-if="form.icon"
              :src="form.icon"
              class="admin-categories__icon-preview"
              fit="cover"
            />
            <el-upload
              :show-file-list="false"
              :disabled="iconUploading"
              :before-upload="beforeIconUpload"
              accept="image/*"
            >
              <el-button size="small" :loading="iconUploading">上传图标</el-button>
            </el-upload>
            <el-input
              v-model="form.icon"
              placeholder="上传后自动填入，也可粘贴图片地址"
              class="admin-categories__icon-input"
            />
          </div>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="9999" controls-position="right" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="enabled">启用</el-radio>
            <el-radio value="disabled">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="onDialogSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="服务分类管理仅管理员可操作。" />
</template>

<style scoped>
.admin-categories__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-categories__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-categories__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-categories__main {
  border: none;
  border-radius: 4px;
}

.admin-categories__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-categories__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-categories__icon {
  width: 40px;
  height: 40px;
  border-radius: 6px;
}

.admin-categories__icon-placeholder {
  color: #c0c4cc;
}

.admin-categories__status--on {
  color: #67c23a;
  font-weight: 500;
}

.admin-categories__status--off {
  color: #909399;
}

.admin-categories__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-categories__icon-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.admin-categories__icon-preview {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.admin-categories__icon-input {
  width: 100%;
}
</style>