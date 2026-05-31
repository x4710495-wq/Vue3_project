<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown, Fold, Expand } from '@element-plus/icons-vue'
import StaffSidebar from '@/components/staff/StaffSidebar.vue'
import { clearAdminUser, getAdminUser } from '@/composables/useAdminAuth'
import { getStaffProvider } from '@/composables/useStaffProvider'
import { apiServerLogout } from '@/services/authServer'

const router = useRouter()
const route = useRoute()
const admin = computed(() => getAdminUser())
const collapsed = ref(false)

const breadcrumbs = computed(() => {
  const items = route.meta.breadcrumb
  if (Array.isArray(items) && items.length) return items
  return ['管理后台', route.meta.title || '首页']
})

const providerProfile = computed(() => getStaffProvider())

const displayName = computed(() => providerProfile.value?.nickname || admin.value?.displayName || '服务者')

const avatarSrc = computed(() => providerProfile.value?.avatar || '')

function toggleAside() {
  collapsed.value = !collapsed.value
}

function onLogout() {
  if (admin.value?.useApi) apiServerLogout()
  else clearAdminUser()
  router.push({ name: 'admin-login' })
}

function onUserCommand(cmd) {
  if (cmd === 'logout') onLogout()
}
</script>

<template>
  <el-container class="staff-layout">
    <el-aside width="220px" class="staff-layout__aside">
      <StaffSidebar />
    </el-aside>

    <el-container class="staff-layout__body">
      <el-header class="staff-layout__header" height="56px">
        <div class="staff-layout__header-left">
          <el-button text class="staff-layout__fold" @click="toggleAside">
            <el-icon :size="20">
              <Expand v-if="collapsed" />
              <Fold v-else />
            </el-icon>
          </el-button>
          <el-breadcrumb separator="/" class="staff-layout__breadcrumb">
            <el-breadcrumb-item v-for="(item, i) in breadcrumbs" :key="i">
              {{ item }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <el-dropdown trigger="click" @command="onUserCommand">
          <span class="staff-layout__user-trigger">
            <el-avatar :size="32" :src="avatarSrc || undefined" class="staff-layout__avatar">
              {{ displayName.slice(0, 1) }}
            </el-avatar>
            <span class="staff-layout__username">{{ displayName }}</span>
            <el-icon class="staff-layout__arrow"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>

      <el-main class="staff-layout__main">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.staff-layout {
  min-height: 100vh;
  background: #f0f2f5;
}

.staff-layout__aside {
  overflow: hidden;
  transition: width 0.2s ease;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
}

.staff-layout__body {
  min-width: 0;
}

.staff-layout__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  padding: 0 16px 0 8px;
}

.staff-layout__header-left {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.staff-layout__fold {
  flex-shrink: 0;
}

.staff-layout__breadcrumb :deep(.el-breadcrumb__inner) {
  color: #606266;
  font-weight: 400;
}

.staff-layout__breadcrumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: #303133;
  font-weight: 500;
}

.staff-layout__user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  outline: none;
}

.staff-layout__avatar {
  background: linear-gradient(135deg, #409eff, #67c23a);
  color: #fff;
  font-size: 0.85rem;
}

.staff-layout__username {
  font-size: 0.9rem;
  color: #303133;
}

.staff-layout__arrow {
  color: #909399;
  font-size: 12px;
}

.staff-layout__main {
  padding: 20px;
  background: #f0f2f5;
}
</style>
