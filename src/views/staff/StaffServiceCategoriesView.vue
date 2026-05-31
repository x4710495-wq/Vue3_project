<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import { fetchAllCategories } from '@/api/category'
import { mapApiCategoryToRow } from '@/utils/categoryMapper'
import { categoryStatusLabel, categoryStatusOptions } from '@/data/serviceCategoriesStore'

const router = useRouter()
const session = computed(() => getAdminUser())

const nameDraft = ref('')
const statusDraft = ref('')
const nameApplied = ref('')
const statusApplied = ref('')

const tableData = ref([])
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const filteredList = computed(() => {
  let list = [...tableData.value]
  if (nameApplied.value) {
    const kw = nameApplied.value.toLowerCase()
    list = list.filter((c) => c.name.toLowerCase().includes(kw))
  }
  if (statusApplied.value) {
    list = list.filter((c) => c.status === statusApplied.value)
  }
  return list.sort((a, b) => a.sortOrder - b.sortOrder)
})

const pagedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredList.value.slice(start, start + pageSize.value)
})

async function reload() {
  listLoading.value = true
  try {
    const list = await fetchAllCategories()
    tableData.value = list.map(mapApiCategoryToRow)
  } catch (e) {
    tableData.value = []
    ElMessage.error(isApiError(e) ? e.message : '加载分类列表失败')
  } finally {
    listLoading.value = false
  }
}

function onSearch() {
  nameApplied.value = nameDraft.value.trim()
  statusApplied.value = statusDraft.value
  currentPage.value = 1
}

function onReset() {
  nameDraft.value = ''
  statusDraft.value = ''
  nameApplied.value = ''
  statusApplied.value = ''
  currentPage.value = 1
}

watch(
  () => filteredList.value.length,
  () => {
    const max = Math.max(1, Math.ceil(filteredList.value.length / pageSize.value) || 1)
    if (currentPage.value > max) currentPage.value = max
  },
)

watch(
  session,
  (u) => {
    if (u && u.role !== 'staff') {
      router.replace({ name: 'admin-dashboard' })
    }
  },
  { immediate: true },
)

onMounted(() => reload())
</script>

<template>
  <div class="staff-categories">
    <el-card shadow="never" class="staff-categories__filter">
      <el-form inline class="staff-categories__filter-form">
        <el-form-item label="分类名称">
          <el-input
            v-model="nameDraft"
            placeholder="请输入分类名称"
            clearable
            style="width: 200px"
          />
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

    <el-card shadow="never" class="staff-categories__main">
      <el-table v-loading="listLoading" :data="pagedList" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="分类名称" min-width="120" />
        <el-table-column label="图标" width="88" align="center">
          <template #default="{ row }">
            <el-image v-if="row.icon" :src="row.icon" class="staff-categories__icon" fit="cover" />
            <span v-else class="staff-categories__icon-placeholder">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <span
              :class="
                row.status === 'enabled'
                  ? 'staff-categories__status--on'
                  : 'staff-categories__status--off'
              "
            >
              {{ categoryStatusLabel(row.status) }}
            </span>
          </template>
        </el-table-column>
      </el-table>

      <div class="staff-categories__pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="filteredList.length"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.staff-categories__filter {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.staff-categories__filter :deep(.el-card__body) {
  padding: 18px 20px 6px;
}

.staff-categories__filter-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.staff-categories__main {
  border: none;
  border-radius: 4px;
}

.staff-categories__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.staff-categories__icon {
  width: 40px;
  height: 40px;
  border-radius: 6px;
}

.staff-categories__icon-placeholder {
  color: #c0c4cc;
}

.staff-categories__status--on {
  color: #67c23a;
  font-weight: 500;
}

.staff-categories__status--off {
  color: #909399;
}

.staff-categories__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
