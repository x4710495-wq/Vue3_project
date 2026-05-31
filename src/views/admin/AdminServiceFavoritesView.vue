<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Refresh, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import { loadAdminFavoriteStatistics, removeAdminFavoritesBatch } from '@/data/favoritesStore'

const router = useRouter()
const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const serviceNameDraft = ref('')
const serviceNameApplied = ref('')

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const deleteLoadingId = ref('')

async function reload() {
  if (!isAdmin.value) return
  listLoading.value = true
  try {
    const data = await loadAdminFavoriteStatistics({
      serviceName: serviceNameApplied.value || undefined,
      orderBy: 'favoriteCount',
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载收藏统计失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  serviceNameApplied.value = serviceNameDraft.value.trim()
  currentPage.value = 1
  reload()
}

function onReset() {
  serviceNameDraft.value = ''
  serviceNameApplied.value = ''
  currentPage.value = 1
  reload()
}

async function onBatchDelete(row) {
  try {
    await ElMessageBox.confirm(
      `确定清理服务「${row.serviceName}」的全部收藏记录？`,
      '批量删除收藏',
      { type: 'warning', confirmButtonText: '确定删除', cancelButtonText: '取消' },
    )
    deleteLoadingId.value = row.serviceId
    const result = await removeAdminFavoritesBatch({ serviceId: Number(row.serviceId) })
    ElMessage.success(result?.deletedCount != null ? `已删除 ${result.deletedCount} 条` : '删除成功')
    reload()
  } catch (e) {
    if (e !== 'cancel' && isApiError(e)) ElMessage.error(e.message)
  } finally {
    deleteLoadingId.value = ''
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
  <div v-if="isAdmin" class="admin-favorites">
    <el-card shadow="never" class="admin-favorites__filter">
      <el-form inline class="admin-favorites__filter-form" label-width="80px">
        <el-form-item label="服务名称">
          <el-input
            v-model="serviceNameDraft"
            placeholder="服务名称（模糊）"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label-width="0">
          <el-button type="primary" :icon="Search" @click="onSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="admin-favorites__main">
      <el-table v-loading="listLoading" :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="serviceId" label="服务ID" width="88" align="center" />
        <el-table-column prop="serviceName" label="服务名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="favoriteCount" label="收藏人数" width="110" align="center" />
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-tooltip content="清理该服务的收藏记录" placement="top">
              <el-button
                link
                type="danger"
                :icon="Delete"
                :loading="deleteLoadingId === row.serviceId"
                @click="onBatchDelete(row)"
              />
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <div class="admin-favorites__pagination">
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
  </div>

  <el-result v-else icon="warning" title="暂无权限" sub-title="服务收藏统计仅管理员可操作。" />
</template>

<style scoped>
.admin-favorites__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.admin-favorites__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.admin-favorites__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.admin-favorites__main {
  border: none;
  border-radius: 4px;
}

.admin-favorites__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.admin-favorites__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
