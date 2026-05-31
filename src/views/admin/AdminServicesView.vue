<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import { apiUploadAdminAvatar } from '@/services/authAdmin'
import {
  createServiceFromAdmin,
  loadAdminServicesPage,
  loadCategoryOptionsForAdmin,
  removeServices,
  saveServiceFromAdmin,
} from '@/services/servicesAdminService'
import { serviceCoverUrl, serviceShelfLabel, serviceShelfOptions } from '@/data/adminServicesStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const categoryOptions = ref(/** @type {{ id: number, name: string }[]} */ ([]))

const categoryDraft = ref(/** @type {number | ''} */ (''))
const nameDraft = ref('')
const statusDraft = ref('')
const categoryApplied = ref(/** @type {number | ''} */ (''))
const nameApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const selectedRows = ref([])

const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const detailVisible = ref(false)
const detailRow = ref(null)
const dialogMode = ref('add')
const formRef = ref()
const coverUploading = ref(false)

const form = reactive({
  id: '',
  categoryId: /** @type {number | ''} */ (''),
  title: '',
  desc: '',
  detail: '',
  cover: '',
  images: /** @type {string[]} */ ([]),
  price: 0,
  unit: '次',
  status: 'on_shelf',
})

const rules = {
  categoryId: [{ required: true, message: '请选择服务分类', trigger: 'change' }],
  title: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  desc: [{ required: true, message: '请输入服务描述', trigger: 'blur' }],
  detail: [{ required: true, message: '请输入服务详情', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

const categoryNameMap = computed(() => {
  const m = /** @type {Record<string, string>} */ ({})
  categoryOptions.value.forEach((c) => {
    m[String(c.id)] = c.name
  })
  return m
})

const pagedList = computed(() => tableData.value)
const canBatchEdit = computed(() => selectedRows.value.length === 1)
const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function loadCategories() {
  try {
    categoryOptions.value = await loadCategoryOptionsForAdmin()
  } catch {
    categoryOptions.value = []
  }
}

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminServicesPage({
      categoryId: categoryApplied.value || '',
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
    ElMessage.error(isApiError(e) ? e.message : '加载服务列表失败')
  } finally {
    listLoading.value = false
  }
}

function categoryLabel(row) {
  return row.categoryName || categoryNameMap.value[String(row.categoryId ?? row.category)] || '—'
}

function onSearch() {
  categoryApplied.value = categoryDraft.value
  nameApplied.value = nameDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  categoryDraft.value = ''
  nameDraft.value = ''
  statusDraft.value = ''
  categoryApplied.value = ''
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
  form.categoryId = categoryOptions.value[0]?.id ?? ''
  form.title = ''
  form.desc = ''
  form.detail = ''
  form.cover = ''
  form.images = []
  form.price = 0
  form.unit = '次'
  form.status = 'on_shelf'
}

function openAdd() {
  if (!categoryOptions.value.length) {
    ElMessage.warning('请先在后台创建并启用至少一个服务分类')
    return
  }
  dialogMode.value = 'add'
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  form.id = row.id
  form.categoryId = row.categoryId ?? (Number(row.category) || '')
  form.title = row.title
  form.desc = row.desc
  form.detail = row.detail
  form.cover = row.cover || ''
  form.images = row.images ? [...row.images] : []
  form.price = row.price
  form.unit = row.unit
  form.status = row.status
  dialogVisible.value = true
}

function openDetail(row) {
  detailRow.value = row
  detailVisible.value = true
}

function onBatchEdit() {
  if (selectedRows.value.length === 1) openEdit(selectedRows.value[0])
}

async function onBatchDelete() {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 条服务吗？`,
      '提示',
      { type: 'warning' },
    )
    await removeServices(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除服务「${row.title}」吗？`, '提示', { type: 'warning' })
    await removeServices([row.id])
    ElMessage.success('删除成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function beforeCoverUpload(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片不超过 5MB')
    return false
  }
  coverUploading.value = true
  try {
    form.cover = await apiUploadAdminAvatar(file)
    ElMessage.success('封面上传成功')
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '封面上传失败')
  } finally {
    coverUploading.value = false
  }
  return false
}

function formatPrice(n) {
  return Number(n).toFixed(2)
}

function buildFormPayload() {
  return {
    categoryId: Number(form.categoryId),
    title: form.title,
    desc: form.desc,
    detail: form.detail,
    cover: form.cover,
    images: form.images.length ? form.images : form.cover ? [form.cover] : undefined,
    price: form.price,
    unit: form.unit,
    status: form.status,
  }
}

async function onDialogSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    const payload = buildFormPayload()
    if (dialogMode.value === 'add') {
      await createServiceFromAdmin(payload)
      ElMessage.success('新增成功')
    } else {
      await saveServiceFromAdmin(form.id, payload)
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
    if (ok) {
      loadCategories().then(() => reload())
    }
  },
  { immediate: true },
)

onMounted(() => {
  if (isAdmin.value) loadCategories()
})
</script>

<template>
  <div v-if="isAdmin" class="admin-services">
    <el-card shadow="never" class="admin-services__filter">
      <el-form inline class="admin-services__filter-form">
        <el-form-item label="服务分类">
          <el-select
            v-model="categoryDraft"
            placeholder="请选择服务分类"
            clearable
            style="width: 180px"
          >
            <el-option
              v-for="c in categoryOptions"
              :key="c.id"
              :label="c.name"
              :value="c.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="服务名称">
          <el-input
            v-model="nameDraft"
            placeholder="请输入服务名称"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="请选择状态" clearable style="width: 140px">
            <el-option
              v-for="opt in serviceShelfOptions"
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

    <el-card shadow="never" class="admin-services__main">
      <div class="admin-services__toolbar">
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
        <el-table-column label="服务分类" min-width="110">
          <template #default="{ row }">{{ categoryLabel(row) }}</template>
        </el-table-column>
        <el-table-column prop="title" label="服务名称" min-width="130" show-overflow-tooltip />
        <el-table-column prop="desc" label="服务描述" min-width="180" show-overflow-tooltip />
        <el-table-column label="服务详情" width="100" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
        <el-table-column label="封面图" width="88" align="center">
          <template #default="{ row }">
            <el-image :src="serviceCoverUrl(row)" class="admin-services__cover" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column label="价格" width="100" align="right">
          <template #default="{ row }">{{ formatPrice(row.price) }}</template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="72" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <span
              :class="
                row.status === 'on_shelf'
                  ? 'admin-services__status--on'
                  : 'admin-services__status--off'
              "
            >
              {{ serviceShelfLabel(row.status) }}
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

      <div class="admin-services__pagination">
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
      :title="dialogMode === 'add' ? '添加家政服务' : '修改家政服务'"
      width="640px"
      top="5vh"
      destroy-on-close
      class="admin-services__dialog"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="服务分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择服务分类" style="width: 100%">
            <el-option
              v-for="c in categoryOptions"
              :key="c.id"
              :label="c.name"
              :value="c.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="服务名称" prop="title">
          <el-input v-model="form.title" placeholder="请输入服务名称" maxlength="64" />
        </el-form-item>
        <el-form-item label="服务描述" prop="desc">
          <el-input v-model="form.desc" placeholder="请输入服务描述" maxlength="200" />
        </el-form-item>
        <el-form-item label="服务详情" prop="detail">
          <el-input
            v-model="form.detail"
            type="textarea"
            :rows="8"
            placeholder="请输入服务详情..."
            maxlength="5000"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="封面图">
          <div class="admin-services__cover-field">
            <el-image
              v-if="form.cover"
              :src="form.cover"
              class="admin-services__cover-preview"
              fit="cover"
            />
            <el-upload
              :show-file-list="false"
              :disabled="coverUploading"
              :before-upload="beforeCoverUpload"
              accept="image/*"
            >
              <div class="admin-services__upload-box">
                <span class="admin-services__upload-plus">+</span>
                <span>点击上传图片</span>
                <span class="admin-services__upload-hint">最多上传1张图片</span>
              </div>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number
            v-model="form.price"
            :min="0"
            :precision="2"
            :step="10"
            controls-position="right"
            placeholder="请输入价格"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="form.unit" placeholder="请输入单位，如：次" maxlength="8" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
            <el-option
              v-for="opt in serviceShelfOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="onDialogSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="服务详情" width="560px" destroy-on-close>
      <template v-if="detailRow">
        <p class="admin-services__detail-title">{{ detailRow.title }}</p>
        <p class="admin-services__detail-meta">
          {{ categoryLabel(detailRow) }} · {{ formatPrice(detailRow.price) }}元/{{
            detailRow.unit
          }}
          · {{ serviceShelfLabel(detailRow.status) }}
        </p>
        <div class="admin-services__detail-body">{{ detailRow.detail }}</div>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="家政服务管理仅管理员可操作。" />
</template>

<style scoped>
.admin-services__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-services__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-services__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-services__main {
  border: none;
  border-radius: 4px;
}

.admin-services__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-services__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-services__cover {
  width: 48px;
  height: 48px;
  border-radius: 6px;
}

.admin-services__status--on {
  color: #67c23a;
  font-weight: 500;
}

.admin-services__status--off {
  color: #909399;
}

.admin-services__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-services__dialog :deep(.el-dialog__body) {
  max-height: 65vh;
  overflow-y: auto;
}

.admin-services__cover-field {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.admin-services__cover-preview {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.admin-services__upload-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 148px;
  height: 148px;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  color: #909399;
  font-size: 0.85rem;
  cursor: pointer;
  transition: border-color 0.2s;
}

.admin-services__upload-box:hover {
  border-color: #409eff;
  color: #409eff;
}

.admin-services__upload-plus {
  font-size: 2rem;
  line-height: 1;
  margin-bottom: 8px;
}

.admin-services__upload-hint {
  font-size: 0.75rem;
  margin-top: 4px;
}

.admin-services__detail-title {
  margin: 0 0 8px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #303133;
}

.admin-services__detail-meta {
  margin: 0 0 16px;
  font-size: 0.9rem;
  color: #909399;
}

.admin-services__detail-body {
  margin: 0;
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}
</style>
