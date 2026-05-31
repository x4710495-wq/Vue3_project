<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import {
  loadUserHomeTipDetail,
  loadUserHomeTipsPage,
  tipCoverUrl,
} from '@/data/homeTipsStore'

const router = useRouter()
const session = computed(() => getAdminUser())

const titleDraft = ref('')
const titleApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const contentViewVisible = ref(false)
const contentViewTitle = ref('')
const contentViewHtml = ref('')
const contentViewLoading = ref(false)

async function reload() {
  listLoading.value = true
  try {
    const fetchSize = titleApplied.value ? 200 : pageSize.value
    const fetchPage = titleApplied.value ? 1 : currentPage.value
    const data = await loadUserHomeTipsPage({
      page: fetchPage,
      pageSize: fetchSize,
    })
    let rows = data.rows
    if (titleApplied.value) {
      const kw = titleApplied.value.toLowerCase()
      rows = rows.filter((t) => t.title.toLowerCase().includes(kw))
      const start = (currentPage.value - 1) * pageSize.value
      tableData.value = rows.slice(start, start + pageSize.value)
      total.value = rows.length
    } else {
      tableData.value = rows
      total.value = data.total
    }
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
  currentPage.value = 1
  reload()
}

function onReset() {
  titleDraft.value = ''
  titleApplied.value = ''
  currentPage.value = 1
  reload()
}

async function openContentView(row) {
  contentViewTitle.value = row.title
  contentViewHtml.value = row.content || ''
  contentViewVisible.value = true
  if (contentViewHtml.value) return
  contentViewLoading.value = true
  try {
    const detail = await loadUserHomeTipDetail(row.id)
    contentViewHtml.value = detail.content
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '加载内容失败')
  } finally {
    contentViewLoading.value = false
  }
}

watch([currentPage, pageSize], () => reload())

watch(
  session,
  (u) => {
    if (u && u.role !== 'staff') {
      router.replace({ name: 'admin-dashboard' })
      return
    }
    if (u?.role === 'staff') reload()
  },
  { immediate: true },
)
</script>

<template>
  <div class="staff-tips">
    <el-card shadow="never" class="staff-tips__filter">
      <el-form inline class="staff-tips__filter-form" label-width="56px">
        <el-form-item label="标题">
          <el-input v-model="titleDraft" placeholder="请输入标题" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label-width="0">
          <el-button type="primary" :icon="Search" @click="onSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="staff-tips__main">
      <el-table
        v-loading="listLoading"
        :data="tableData"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="140" show-overflow-tooltip />
        <el-table-column label="封面图" width="88" align="center">
          <template #default="{ row }">
            <el-image :src="tipCoverUrl(row)" fit="cover" class="staff-tips__cover" />
          </template>
        </el-table-column>
        <el-table-column prop="intro" label="摘要" min-width="180" show-overflow-tooltip />
        <el-table-column label="内容" width="88" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openContentView(row)">查看</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="views" label="浏览次数" width="96" align="center" />
        <el-table-column prop="publishedAt" label="发布时间" width="170" />
      </el-table>

      <div class="staff-tips__pagination">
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
      v-model="contentViewVisible"
      :title="contentViewTitle || '贴士内容'"
      width="640px"
      destroy-on-close
    >
      <div v-loading="contentViewLoading" class="staff-tips__content-view" v-html="contentViewHtml" />
      <template #footer>
        <el-button type="primary" @click="contentViewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.staff-tips__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.staff-tips__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.staff-tips__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.staff-tips__main {
  border: none;
  border-radius: 4px;
}

.staff-tips__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.staff-tips__cover {
  width: 48px;
  height: 48px;
  border-radius: 4px;
}

.staff-tips__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.staff-tips__content-view {
  min-height: 120px;
  max-height: 50vh;
  overflow-y: auto;
  padding: 8px 4px;
  font-size: 0.95rem;
  line-height: 1.8;
  color: #606266;
}

.staff-tips__content-view :deep(img) {
  max-width: 100%;
}

.staff-tips__content-view :deep(p) {
  margin: 0 0 0.75em;
}
</style>
