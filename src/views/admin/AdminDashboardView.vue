<script setup>
import { computed } from 'vue'
import { User, Avatar, List, Wallet } from '@element-plus/icons-vue'
import AdminOrderChart from '@/components/admin/AdminOrderChart.vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { adminOverviewStats } from '@/data/adminDashboard'

const admin = computed(() => getAdminUser())
const isAdmin = computed(() => admin.value?.role === 'admin')

const statCards = [
  {
    key: 'userCount',
    label: '用户总数',
    value: adminOverviewStats.userCount,
    icon: User,
    color: '#9254de',
    bg: 'rgba(146, 84, 222, 0.12)',
  },
  {
    key: 'providerCount',
    label: '服务者总数',
    value: adminOverviewStats.providerCount,
    icon: Avatar,
    color: '#eb2f96',
    bg: 'rgba(235, 47, 150, 0.12)',
  },
  {
    key: 'orderCount',
    label: '订单总数',
    value: adminOverviewStats.orderCount,
    icon: List,
    color: '#409eff',
    bg: 'rgba(64, 158, 255, 0.12)',
  },
  {
    key: 'orderAmount',
    label: '订单总金额(元)',
    value: adminOverviewStats.orderAmount,
    icon: Wallet,
    color: '#67c23a',
    bg: 'rgba(103, 194, 58, 0.12)',
  },
]
</script>

<template>
  <div v-if="isAdmin" class="admin-home">
    <el-row :gutter="16" class="admin-home__stats">
      <el-col v-for="card in statCards" :key="card.key" :xs="24" :sm="12" :lg="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-card__inner">
            <div class="stat-card__icon" :style="{ background: card.bg, color: card.color }">
              <el-icon :size="28"><component :is="card.icon" /></el-icon>
            </div>
            <div class="stat-card__content">
              <span class="stat-card__label">{{ card.label }}</span>
              <span class="stat-card__value">{{ card.value }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" class="admin-home__chart-card">
      <template #header>
        <span class="admin-home__chart-title">最近30天订单统计</span>
      </template>
      <AdminOrderChart />
    </el-card>
  </div>

  <el-result
    v-else
    icon="warning"
    title="暂无权限"
    sub-title="首页统计仅管理员可查看，家政人员请等待后续功能开放。"
  />
</template>

<style scoped>
.admin-home__stats {
  margin-bottom: 16px;
}

.admin-home__stats .el-col {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 8px;
  border: none;
}

.stat-card :deep(.el-card__body) {
  padding: 20px;
}

.stat-card__inner {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-card__icon {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-card__content {
  min-width: 0;
}

.stat-card__label {
  display: block;
  font-size: 0.875rem;
  color: #909399;
  margin-bottom: 8px;
}

.stat-card__value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.admin-home__chart-card {
  border-radius: 8px;
  border: none;
}

.admin-home__chart-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
}

.admin-home__chart-title {
  font-size: 1rem;
  font-weight: 600;
  color: #303133;
}

.admin-home__chart-card :deep(.el-card__body) {
  padding: 12px 16px 8px;
}
</style>
