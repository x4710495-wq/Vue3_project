<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, Hide, View } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import TipRichEditor from '@/components/admin/TipRichEditor.vue'
import { isApiError } from '@/api/http'
import { apiUploadAdminAvatar } from '@/services/authAdmin'
import { resolveMediaUrl } from '@/utils/media'
import {
  createHomeTipByAdmin,
  deleteHomeTipsByAdmin,
  homeTipStatusOptions,
  homeTipStatusTagType,
  loadAdminHomeTipDetail,
  loadAdminHomeTipsPage,
  setHomeTipStatusByAdmin,
  tipCoverUrl,
  updateHomeTipByAdmin,
} from '@/data/homeTipsStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const titleDraft = ref('')
const statusDraft = ref('')
const titleApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const uploadLoading = ref(false)
const submitLoading = ref(false)
const actionLoadingId = ref('')
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const dialogMode = ref('add')
const formRef = ref()
const contentViewVisible = ref(false)
const contentViewHtml = ref('')

const form = reactive({
  id: '',
  title: '',
  cover: '',
  coverPath: '',
  content: '',
  status: 1,
  publishedAt: '',
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [
    {
      validator: (_rule, value, callback) => {
        const text = String(value || '')
          .replace(/<[^>]+>/g, '')
          .trim()
        if (!text) callback(new Error('请输入内容'))
        else callback()
      },
      trigger: 'blur',
    },
  ],
}

const canBatchEdit = computed(() => selectedRows.value.length === 1)
const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminHomeTipsPage({
      title: titleApplied.value || undefined,
      status: statusApplied.value || '',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载贴士列表失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  titleApplied.value = titleDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
  reload()
}

function onReset() {
  titleDraft.value = ''
  statusDraft.value = ''
  titleApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
  reload()
}

function onSelectionChange(rows) {
  selectedRows.value = rows
}

function resetForm() {
  form.id = ''
  form.title = ''
  form.cover = ''
  form.coverPath = ''
  form.content = ''
  form.status = 1
  form.publishedAt = ''
}

function openAdd() {
  dialogMode.value = 'add'
  resetForm()
  dialogVisible.value = true
}

async function openEdit(row) {
  dialogMode.value = 'edit'
  form.id = row.id
  form.title = row.title
  form.cover = row.cover
  form.coverPath = row.coverImage || row.cover
  form.content = row.content
  form.status = row.status
  form.publishedAt = row.publishedAt || ''
  dialogVisible.value = true
  try {
    const detail = await loadAdminHomeTipDetail(row.id)
    form.content = detail.content
    form.cover = detail.cover
    form.coverPath = detail.coverImage
    form.status = detail.status
    form.publishedAt = detail.publishedAt || ''
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '加载详情失败')
  }
}

async function openContentView(row) {
  contentViewHtml.value = row.content || ''
  contentViewVisible.value = true
  if (contentViewHtml.value) return
  try {
    const detail = await loadAdminHomeTipDetail(row.id)
    contentViewHtml.value = detail.content
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '加载内容失败')
  }
}

function onBatchEdit() {
  if (selectedRows.value.length === 1) openEdit(selectedRows.value[0])
}

async function onBatchDelete() {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 条贴士吗？`,
      '提示',
      { type: 'warning' },
    )
    await deleteHomeTipsByAdmin(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除贴士「${row.title}」吗？`, '提示', { type: 'warning' })
    await deleteHomeTipsByAdmin([row.id])
    ElMessage.success('删除成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onToggleStatus(row) {
  const next = row.status === 1 ? 0 : 1
  const label = next === 1 ? '发布' : '转为草稿'
  try {
    await ElMessageBox.confirm(`确定${label}「${row.title}」吗？`, '提示', { type: 'warning' })
    actionLoadingId.value = row.id
    await setHomeTipStatusByAdmin(row.id, next)
    ElMessage.success('状态已更新')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    actionLoadingId.value = ''
  }
}

async function beforeCoverUpload(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('图片不超过 2MB')
    return false
  }
  uploadLoading.value = true
  try {
    const url = await apiUploadAdminAvatar(file)
    form.coverPath = url
    form.cover = resolveMediaUrl(url)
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
      title: form.title.trim(),
      coverImage: form.coverPath || form.cover,
      content: form.content,
      status: form.status,
    }
    if (dialogMode.value === 'add') {
      await createHomeTipByAdmin(payload)
      ElMessage.success('添加成功')
    } else {
      await updateHomeTipByAdmin(form.id, payload)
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
  <div v-if="isAdmin" class="admin-tips">
    <el-card shadow="never" class="admin-tips__filter">
      <el-form inline class="admin-tips__filter-form" label-width="56px">
        <el-form-item label="标题">
          <el-input v-model="titleDraft" placeholder="请输入标题" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in homeTipStatusOptions"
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

    <el-card shadow="never" class="admin-tips__main">
      <div class="admin-tips__toolbar">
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
        <el-table-column prop="title" label="标题" min-width="140" show-overflow-tooltip />
        <el-table-column label="封面图" width="88" align="center">
          <template #default="{ row }">
            <el-image :src="tipCoverUrl(row)" fit="cover" class="admin-tips__cover" />
          </template>
        </el-table-column>
        <el-table-column prop="intro" label="摘要" min-width="160" show-overflow-tooltip />
        <el-table-column label="内容" width="88" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openContentView(row)">查看</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="views" label="浏览次数" width="96" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <el-tag :type="homeTipStatusTagType(row.status)" size="small" effect="light">
              {{ row.statusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="publishedAt" label="发布时间" width="170" />
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" title="编辑" @click="openEdit(row)" />
            <el-button
              link
              :type="row.status === 1 ? 'warning' : 'success'"
              :icon="row.status === 1 ? Hide : View"
              :title="row.status === 1 ? '转为草稿' : '发布'"
              :loading="actionLoadingId === row.id"
              @click="onToggleStatus(row)"
            />
            <el-button link type="danger" :icon="Delete" title="删除" @click="onRowDelete(row)" />
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-tips__pagination">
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
      :title="dialogMode === 'add' ? '添加居家贴士' : '修改居家贴士'"
      width="760px"
      destroy-on-close
      class="admin-tips__dialog"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" maxlength="64" />
        </el-form-item>
        <el-form-item label="封面图">
          <div class="admin-tips__cover-field">
            <el-upload
              class="admin-tips__cover-upload"
              :show-file-list="false"
              :disabled="uploadLoading"
              :before-upload="beforeCoverUpload"
              accept="image/*"
            >
              <div v-if="form.cover" class="admin-tips__cover-preview-wrap">
                <el-image :src="form.cover" fit="cover" class="admin-tips__cover-preview" />
              </div>
              <div v-else class="admin-tips__cover-placeholder">
                <span class="admin-tips__cover-plus">+</span>
              </div>
            </el-upload>
            <p class="admin-tips__cover-hint">点击上传图片，最多上传 1 张</p>
          </div>
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <TipRichEditor v-model="form.content" placeholder="请输入内容..." />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="opt in homeTipStatusOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="onDialogSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="contentViewVisible" title="贴士内容" width="640px" destroy-on-close>
      <div class="admin-tips__content-view" v-html="contentViewHtml" />
      <template #footer>
        <el-button type="primary" @click="contentViewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="居家贴士管理仅管理员可操作。" />
</template>

<style scoped>
.admin-tips__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-tips__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-tips__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-tips__main {
  border: none;
  border-radius: 4px;
}

.admin-tips__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-tips__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-tips__cover {
  width: 48px;
  height: 48px;
  border-radius: 4px;
}

.admin-tips__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-tips__cover-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.admin-tips__cover-upload :deep(.el-upload) {
  display: block;
}

.admin-tips__cover-placeholder {
  width: 120px;
  height: 120px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  cursor: pointer;
  transition: border-color 0.2s;
}

.admin-tips__cover-placeholder:hover {
  border-color: #409eff;
}

.admin-tips__cover-plus {
  font-size: 2rem;
  color: #c0c4cc;
  line-height: 1;
}

.admin-tips__cover-preview-wrap {
  width: 120px;
  height: 120px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #ebeef5;
  cursor: pointer;
}

.admin-tips__cover-preview {
  width: 120px;
  height: 120px;
}

.admin-tips__cover-hint {
  margin: 0;
  font-size: 0.8rem;
  color: #909399;
}

.admin-tips__dialog :deep(.el-dialog__body) {
  max-height: 70vh;
  overflow-y: auto;
}

.admin-tips__content-view {
  min-height: 120px;
  max-height: 50vh;
  overflow-y: auto;
  padding: 8px 4px;
  font-size: 0.95rem;
  line-height: 1.8;
  color: #606266;
}

.admin-tips__content-view :deep(img) {
  max-width: 100%;
}

.admin-tips__content-view :deep(p) {
  margin: 0 0 0.75em;
}
</style>
