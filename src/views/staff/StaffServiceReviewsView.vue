<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Picture, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { getAdminUser } from '@/composables/useAdminAuth'
import { getStaffProvider } from '@/composables/useStaffProvider'
import { serverSessionVersion } from '@/services/authServer'
import { loadStaffEvaluationsPage } from '@/data/evaluationsStore'

const router = useRouter()
const session = computed(() => getAdminUser())

const provider = computed(() => {
  serverSessionVersion.value
  return getStaffProvider()
})

const tableData = ref([])
const total = ref(0)
const listLoading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

async function reload() {
  if (!provider.value) {
    tableData.value = []
    total.value = 0
    return
  }
  listLoading.value = true
  try {
    const data = await loadStaffEvaluationsPage({
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = data.rows
    total.value = data.total
  } catch (e) {
    tableData.value = []
    total.value = 0
    ElMessage.error(isApiError(e) ? e.message : '加载评价列表失败')
  } finally {
    listLoading.value = false
  }
}

function onRefresh() {
  reload()
}

watch(provider, () => {
  if (provider.value) reload()
}, { immediate: true })

watch([currentPage, pageSize], () => {
  if (provider.value) reload()
})

watch(
  session,
  (u) => {
    if (u && u.role !== 'staff') {
      router.replace({ name: 'admin-dashboard' })
    }
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="!provider" class="staff-reviews">
    <el-card shadow="never" class="staff-reviews__main">
      <el-result
        icon="warning"
        title="未关联服务者档案"
        sub-title="当前账号无法查看服务评价，请使用已注册的服务者账号登录。"
      >
        <template #extra>
          <el-button type="primary" @click="router.push({ name: 'staff-home' })">返回首页</el-button>
        </template>
      </el-result>
    </el-card>
  </div>

  <div v-else class="staff-reviews">
    <el-card shadow="never" class="staff-reviews__toolbar-card">
      <el-button :icon="Refresh" @click="onRefresh">刷新</el-button>
    </el-card>

    <el-card shadow="never" class="staff-reviews__main">
      <el-table v-loading="listLoading" :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="reviewId" label="ID" width="80" />
        <el-table-column prop="serviceName" label="服务" min-width="120" show-overflow-tooltip />
        <el-table-column prop="userName" label="用户" width="100" />
        <el-table-column label="评分" width="150">
          <template #default="{ row }">
            <el-rate :model-value="row.rating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column label="评价图片" width="130">
          <template #default="{ row }">
            <div v-if="row.images?.length" class="staff-reviews__imgs">
              <a
                v-for="(img, i) in row.images.slice(0, 3)"
                :key="`${row.id}-${i}-${img}`"
                :href="img"
                target="_blank"
                rel="noopener noreferrer"
                class="staff-reviews__img-link"
              >
                <img
                  :src="img"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                  alt="评价图片"
                  class="staff-reviews__img"
                />
              </a>
            </div>
            <el-icon v-else class="staff-reviews__no-img" :size="28"><Picture /></el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评价内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="评价时间" width="170" />
      </el-table>

      <div class="staff-reviews__pagination">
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
</template>

<style scoped>
.staff-reviews__toolbar-card {
  margin-bottom: 16px;
  border: none;
  border-radius: 4px;
}

.staff-reviews__toolbar-card :deep(.el-card__body) {
  padding: 14px 20px;
}

.staff-reviews__main {
  border: none;
  border-radius: 4px;
}

.staff-reviews__main :deep(.el-card__body) {
  padding: 16px 20px 20px;
}

.staff-reviews__imgs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.staff-reviews__img-link {
  display: block;
  flex-shrink: 0;
}

.staff-reviews__img {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
  display: block;
  background: #f5f7fa;
}

.staff-reviews__no-img {
  color: #dcdfe6;
}

.staff-reviews__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
