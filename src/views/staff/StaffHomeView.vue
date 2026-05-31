<script setup>
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Clock, Document, List, Wallet } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { getStaffProvider } from '@/composables/useStaffProvider'
import { providerCertLabel } from '@/data/serviceProvidersStore'
import { serverSessionVersion } from '@/services/authServer'

const router = useRouter()
const session = computed(() => getAdminUser())

const provider = computed(() => {
  serverSessionVersion.value
  return getStaffProvider()
})

const displayName = computed(() => provider.value?.nickname || session.value?.displayName || '服务者')

const needCert = computed(() => {
  const p = provider.value
  if (!p) return true
  return p.certStatus !== 'approved'
})

const quickCards = [
  {
    key: 'cert',
    title: '实名认证',
    desc: '完成实名认证，开始接收订单',
    icon: Document,
    color: '#409eff',
    bg: 'rgba(64, 158, 255, 0.1)',
  },
  {
    key: 'orders',
    title: '我的订单',
    desc: '查看和管理服务订单',
    icon: List,
    color: '#67c23a',
    bg: 'rgba(103, 194, 58, 0.1)',
  },
  {
    key: 'withdraw',
    title: '提现记录',
    desc: '申请提现，查看提现记录',
    icon: Wallet,
    color: '#e6a23c',
    bg: 'rgba(230, 162, 60, 0.12)',
  },
]

function onCardClick(key) {
  if (key === 'cert') {
    router.push({ name: 'staff-cert' })
    return
  }
  if (key === 'orders') {
    router.push({ name: 'staff-service-orders' })
    return
  }
  if (key === 'withdraw') {
    router.push({ name: 'staff-withdrawals' })
  }
}

function goCert() {
  router.push({ name: 'staff-cert' })
}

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
  <div class="staff-home">
    <section class="staff-home__welcome">
      <el-avatar :size="72" :src="provider?.avatar || undefined" class="staff-home__avatar">
        {{ displayName.slice(0, 1) }}
      </el-avatar>
      <h1 class="staff-home__title">欢迎使用家政服务平台</h1>
      <p class="staff-home__subtitle">感谢您加入我们的服务团队！</p>
    </section>

    <el-row :gutter="20" class="staff-home__cards">
      <el-col v-for="card in quickCards" :key="card.key" :xs="24" :sm="8">
        <el-card class="staff-home__card" shadow="hover" @click="onCardClick(card.key)">
          <div class="staff-home__card-icon" :style="{ background: card.bg, color: card.color }">
            <el-icon :size="28"><component :is="card.icon" /></el-icon>
          </div>
          <h3 class="staff-home__card-title">{{ card.title }}</h3>
          <p class="staff-home__card-desc">{{ card.desc }}</p>
        </el-card>
      </el-col>
    </el-row>

    <section class="staff-home__notice-section">
      <h2 class="staff-home__notice-heading">
        <el-icon class="staff-home__notice-icon"><Clock /></el-icon>
        重要提示
      </h2>
      <el-alert
        v-if="needCert"
        type="warning"
        :closable="false"
        show-icon
        class="staff-home__alert"
      >
        <template #title>
          <span class="staff-home__alert-title">实名认证提醒</span>
        </template>
        <p class="staff-home__alert-body">
          为了保障服务质量，您需要完成实名认证后才能接收订单派单。请前往
          <el-link type="primary" :underline="false" @click="goCert">实名认证</el-link>
          页面提交认证材料。
          <template v-if="provider">
            当前状态：{{ providerCertLabel(provider.certStatus) }}。
          </template>
        </p>
      </el-alert>
      <el-alert v-else type="success" :closable="false" show-icon class="staff-home__alert">
        <template #title>
          <span class="staff-home__alert-title">认证已通过</span>
        </template>
        <p class="staff-home__alert-body">
          您已完成实名认证，可正常接收平台派单。请留意「我的订单」中的待服务订单并及时处理。
        </p>
      </el-alert>
    </section>
  </div>
</template>

<style scoped>
.staff-home {
  max-width: 1100px;
  margin: 0 auto;
}

.staff-home__welcome {
  text-align: center;
  padding: 32px 16px 40px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.staff-home__avatar {
  margin-bottom: 16px;
  background: linear-gradient(135deg, #409eff, #79bbff);
  color: #fff;
  font-size: 1.5rem;
}

.staff-home__title {
  margin: 0 0 8px;
  font-size: 1.65rem;
  font-weight: 600;
  color: #303133;
}

.staff-home__subtitle {
  margin: 0;
  font-size: 0.95rem;
  color: #909399;
}

.staff-home__cards {
  margin-bottom: 20px;
}

.staff-home__card {
  cursor: pointer;
  text-align: center;
  border: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.staff-home__card:hover {
  transform: translateY(-2px);
}

.staff-home__card :deep(.el-card__body) {
  padding: 28px 20px 24px;
}

.staff-home__card-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.staff-home__card-title {
  margin: 0 0 8px;
  font-size: 1.05rem;
  font-weight: 600;
  color: #303133;
}

.staff-home__card-desc {
  margin: 0;
  font-size: 0.875rem;
  color: #909399;
  line-height: 1.5;
}

.staff-home__notice-section {
  background: #fff;
  border-radius: 8px;
  padding: 20px 24px 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.staff-home__notice-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  font-size: 1rem;
  font-weight: 600;
  color: #303133;
}

.staff-home__notice-icon {
  color: #909399;
}

.staff-home__alert-title {
  font-weight: 600;
}

.staff-home__alert-body {
  margin: 8px 0 0;
  font-size: 0.9rem;
  line-height: 1.7;
  color: #606266;
}
</style>
