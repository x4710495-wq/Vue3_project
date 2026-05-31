<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import {
  createAnnouncement,
  loadAdminAnnouncementDetail,
  loadAdminAnnouncementsPage,
  removeAnnouncements,
  saveAnnouncement,
} from '@/data/homeNoticesStore'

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
const selectedRows = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const dialogMode = ref('add')
const dialogLoading = ref(false)
const submitLoading = ref(false)
const formRef = ref()

const form = reactive({
  id: '',
  title: '',
  content: '',
  status: 1,
  publishedAt: '',
})

const statusOptions = [
  { label: '已发布', value: '1' },
  { label: '隐藏', value: '0' },
]

const rules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }],
}

const canBatchEdit = computed(() => selectedRows.value.length === 1)
const canBatchDelete = computed(() => selectedRows.value.length > 0)

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminAnnouncementsPage({
      title: titleApplied.value || undefined,
      status: statusApplied.value,
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载公告列表失败')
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
  dialogVisible.value = true
  dialogLoading.value = true
  resetForm()
  try {
    const detail = await loadAdminAnnouncementDetail(row.id)
    form.id = detail.id
    form.title = detail.title
    form.content = detail.content
    form.status = detail.status
    form.publishedAt = detail.publishedAt || ''
  } catch (e) {
    dialogVisible.value = false
    ElMessage.error(isApiError(e) ? e.message : '加载公告详情失败')
  } finally {
    dialogLoading.value = false
  }
}

function onBatchEdit() {
  if (selectedRows.value.length === 1) openEdit(selectedRows.value[0])
}

async function onBatchDelete() {
  if (!selectedRows.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 条公告吗？`,
      '提示',
      { type: 'warning' },
    )
    await removeAnnouncements(selectedRows.value.map((r) => r.id))
    ElMessage.success('删除成功')
    selectedRows.value = []
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onRowDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除公告「${row.title}」吗？`, '提示', { type: 'warning' })
    await removeAnnouncements([row.id])
    ElMessage.success('删除成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  }
}

async function onDialogSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    submitLoading.value = true
    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      status: form.status,
      publishedAt: form.publishedAt || undefined,
    }
    if (dialogMode.value === 'add') {
      await createAnnouncement(payload)
      ElMessage.success('新增成功')
    } else {
      await saveAnnouncement(form.id, payload)
      ElMessage.success('修改成功')
    }
    dialogVisible.value = false
    reload()
  } catch (e) {
    if (isApiError(e)) ElMessage.error(e.message)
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
  <div v-if="isAdmin" class="admin-notices">
    <el-card shadow="never" class="admin-notices__filter">
      <el-form inline class="admin-notices__filter-form" label-width="72px">
        <el-form-item label="公告标题">
          <el-input
            v-model="titleDraft"
            placeholder="请输入公告标题"
            clearable
            style="width: 220px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusDraft" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in statusOptions"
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

    <el-card shadow="never" class="admin-notices__main">
      <div class="admin-notices__toolbar">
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
        :data="tableData"
        stripe
        border
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column prop="id" label="ID" width="72" align="center" />
        <el-table-column prop="title" label="公告标题" min-width="140" show-overflow-tooltip />
        <el-table-column prop="content" label="公告内容" min-width="280" show-overflow-tooltip />
        <el-table-column prop="publishedAt" label="发布时间" min-width="168" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <span :class="row.enabled ? 'admin-notices__on' : 'admin-notices__off'">
              {{ row.enabled ? '已发布' : '隐藏' }}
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

      <div class="admin-notices__pagination">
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
      :title="dialogMode === 'add' ? '新增公告' : '修改公告'"
      width="560px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form
        v-loading="dialogLoading"
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="88px"
      >
        <el-form-item label="公告标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入公告标题" maxlength="64" />
        </el-form-item>
        <el-form-item label="公告内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="5"
            placeholder="请输入公告内容（用户端顶部轮播展示）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="发布时间">
          <el-date-picker
            v-model="form.publishedAt"
            type="datetime"
            placeholder="不填则使用当前时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">发布</el-radio>
            <el-radio :value="0">隐藏</el-radio>
          </el-radio-group>
          <span class="admin-notices__hint">隐藏后不在用户端顶部展示</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="onDialogSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="通知管理仅管理员可操作。" />
</template>

<style scoped>
.admin-notices__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-notices__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-notices__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-notices__main {
  border: none;
  border-radius: 4px;
}

.admin-notices__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-notices__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.admin-notices__on {
  color: #67c23a;
  font-weight: 500;
}

.admin-notices__off {
  color: #909399;
}

.admin-notices__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.admin-notices__hint {
  margin-left: 12px;
  font-size: 0.8rem;
  color: #909399;
}
</style>
