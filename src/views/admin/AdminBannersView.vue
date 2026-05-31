<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, Hide, View } from '@element-plus/icons-vue'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import { apiUploadAdminAvatar } from '@/services/authAdmin'
import { resolveMediaUrl } from '@/utils/media'
import {
  bannerStatusOptions,
  bannerStatusTagType,
  createBannerByAdmin,
  deleteBannersByAdmin,
  loadAdminBannersPage,
  setBannerStatusByAdmin,
  updateBannerByAdmin,
} from '@/data/homeBannersStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const statusDraft = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const uploadLoading = ref(false)
const actionLoadingId = ref('')
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const dialogMode = ref('add')
const submitLoading = ref(false)
const formRef = ref()

const form = reactive({
  id: '',
  imageUrl: '',
  imagePreview: '',
  sortOrder: 1,
  status: 1,
})

const rules = {
  imageUrl: [{ required: true, message: '请上传图片', trigger: 'change' }],
  sortOrder: [{ required: true, message: '请输入排序', trigger: 'blur' }],
}

const canBatchEdit = computed(() => selectedRows.value.length === 1)
const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminBannersPage({
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载轮播图失败')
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

function onSelectionChange(rows) {
  selectedRows.value = rows
}

function resetForm() {
  form.id = ''
  form.imageUrl = ''
  form.imagePreview = ''
  form.sortOrder = 1
  form.status = 1
}

function openAdd() {
  dialogMode.value = 'add'
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  form.id = row.id
  form.imageUrl = row.imageUrl
  form.imagePreview = row.image
  form.sortOrder = row.sortOrder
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
      `确定删除选中的 ${selectedRows.value.length} 条轮播图吗？`,
      '提示',
      { type: 'warning' },
    )
    await deleteBannersByAdmin(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm('确定删除该轮播图吗？', '提示', { type: 'warning' })
    await deleteBannersByAdmin([row.id])
    ElMessage.success('删除成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onToggleStatus(row) {
  const nextStatus = row.status === 1 ? 0 : 1
  const action = nextStatus === 0 ? '隐藏' : '显示'
  try {
    await ElMessageBox.confirm(`确定${action}该轮播图吗？`, '提示', { type: 'warning' })
    actionLoadingId.value = row.id
    await setBannerStatusByAdmin(row.id, nextStatus)
    ElMessage.success(`已${action}`)
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    actionLoadingId.value = ''
  }
}

async function beforeImageUpload(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 3 * 1024 * 1024) {
    ElMessage.warning('图片不超过 3MB')
    return false
  }
  uploadLoading.value = true
  try {
    const url = await apiUploadAdminAvatar(file)
    form.imageUrl = url
    form.imagePreview = resolveMediaUrl(url)
    formRef.value?.validateField('imageUrl')
    ElMessage.success('图片上传成功')
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '上传失败')
  } finally {
    uploadLoading.value = false
  }
  return false
}

async function onDialogSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitLoading.value = true
  try {
    const payload = {
      imageUrl: form.imageUrl,
      sortOrder: form.sortOrder,
      status: form.status,
    }
    if (dialogMode.value === 'add') {
      await createBannerByAdmin(payload)
      ElMessage.success('添加成功')
    } else {
      await updateBannerByAdmin(form.id, payload)
      ElMessage.success('修改成功')
    }
    dialogVisible.value = false
    reload()
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '保存失败')
  } finally {
    submitLoading.value = false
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
  <div v-if="isAdmin" class="admin-banners">
    <el-card shadow="never" class="admin-banners__filter">
      <el-form inline class="admin-banners__filter-form" label-width="56px">
        <el-form-item label="状态">
          <el-select
            v-model="statusDraft"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="opt in bannerStatusOptions"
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

    <el-card shadow="never" class="admin-banners__main">
      <div class="admin-banners__toolbar">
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
        :data="tableData"
        stripe
        border
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="图片" width="120" align="center">
          <template #default="{ row }">
            <el-image
              :src="row.image"
              :preview-src-list="[row.image]"
              fit="cover"
              class="admin-banners__thumb"
            />
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <el-tag :type="bannerStatusTagType(row.status)" size="small" effect="light">
              {{ row.statusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="170" />
        <el-table-column prop="updatedAt" label="更新时间" width="170" />
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" title="编辑" @click="openEdit(row)" />
            <el-button
              link
              :type="row.status === 1 ? 'warning' : 'success'"
              :icon="row.status === 1 ? Hide : View"
              :title="row.status === 1 ? '隐藏' : '显示'"
              :loading="actionLoadingId === row.id"
              @click="onToggleStatus(row)"
            />
            <el-button link type="danger" :icon="Delete" title="删除" @click="onRowDelete(row)" />
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-banners__pagination">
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
      :title="dialogMode === 'add' ? '新增轮播图' : '修改轮播图'"
      width="480px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="图片" prop="imageUrl">
          <div class="admin-banners__image-field">
            <el-upload
              class="admin-banners__upload"
              :show-file-list="false"
              :before-upload="beforeImageUpload"
              :disabled="uploadLoading"
              accept="image/*"
            >
              <el-image
                v-if="form.imagePreview"
                :src="form.imagePreview"
                fit="cover"
                class="admin-banners__preview"
              />
              <div v-else class="admin-banners__upload-placeholder">
                <span v-if="!uploadLoading">+</span>
                <p>{{ uploadLoading ? '上传中…' : '点击上传图片' }}</p>
              </div>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number
            v-model="form.sortOrder"
            :min="0"
            :max="9999"
            controls-position="right"
            style="width: 100%"
          />
          <p class="admin-banners__hint">数值越小越靠前</p>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">显示</el-radio>
            <el-radio :value="0">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="onDialogSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="轮播图管理仅管理员可操作。" />
</template>

<style scoped>
.admin-banners__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-banners__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-banners__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-banners__main {
  border: none;
  border-radius: 4px;
}

.admin-banners__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-banners__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-banners__thumb {
  width: 96px;
  height: 48px;
  border-radius: 4px;
  cursor: pointer;
}

.admin-banners__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-banners__image-field {
  width: 100%;
}

.admin-banners__upload :deep(.el-upload) {
  display: block;
}

.admin-banners__preview {
  width: 240px;
  height: 108px;
  border-radius: 6px;
  border: 1px solid #ebeef5;
  cursor: pointer;
}

.admin-banners__upload-placeholder {
  width: 240px;
  height: 108px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #fafafa;
  cursor: pointer;
  color: #909399;
  font-size: 0.8rem;
}

.admin-banners__upload-placeholder span {
  font-size: 1.5rem;
  color: #c0c4cc;
}

.admin-banners__hint {
  margin: 6px 0 0;
  font-size: 0.8rem;
  color: #909399;
}
</style>
