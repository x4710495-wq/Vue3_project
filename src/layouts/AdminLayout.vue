<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'
import AdminSidebar from '@/components/admin/AdminSidebar.vue'
import { clearAdminUser, getAdminUser } from '@/composables/useAdminAuth'
import { apiAdminLogout } from '@/services/authAdmin'

const router = useRouter()
const route = useRoute()
const admin = computed(() => getAdminUser())

const breadcrumbs = computed(() => {
  const items = route.meta.breadcrumb
  if (Array.isArray(items) && items.length) return items
  return ['管理后台', route.meta.title || '首页']
})

function onLogout() {
  if (admin.value?.useApi) apiAdminLogout()
  else clearAdminUser()
  router.push({ name: 'admin-login' })
}

function onUserCommand(cmd) {
  if (cmd === 'logout') onLogout()
}
</script>

<template>
  <el-container class="admin-layout">
    <el-aside width="220px" class="admin-layout__aside">
      <AdminSidebar />
    </el-aside>

    <el-container class="admin-layout__body">
      <el-header class="admin-layout__header" height="56px">
        <el-breadcrumb separator="/" class="admin-layout__breadcrumb">
          <el-breadcrumb-item v-for="(item, i) in breadcrumbs" :key="i">
            {{ item }}
          </el-breadcrumb-item>
        </el-breadcrumb>

        <el-dropdown trigger="click" @command="onUserCommand">
          <span class="admin-layout__user-trigger">
            <el-avatar :size="32" class="admin-layout__avatar">
              {{ (admin?.username || 'A').slice(0, 1).toUpperCase() }}
            </el-avatar>
            <span class="admin-layout__username">{{ admin?.displayName || admin?.username }}</span>
            <el-icon class="admin-layout__arrow"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>

      <el-main class="admin-layout__main">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: #f0f2f5;
}

.admin-layout__aside {
  overflow: hidden;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
}

.admin-layout__body {
  min-width: 0;
}

.admin-layout__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  padding: 0 20px;
}

.admin-layout__breadcrumb :deep(.el-breadcrumb__inner) {
  color: #606266;
  font-weight: 400;
}

.admin-layout__breadcrumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: #303133;
  font-weight: 500;
}

.admin-layout__user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  outline: none;
}

.admin-layout__avatar {
  background: #409eff;
  color: #fff;
  font-size: 0.85rem;
}

.admin-layout__username {
  font-size: 0.9rem;
  color: #303133;
}

.admin-layout__arrow {
  color: #909399;
  font-size: 12px;
}

.admin-layout__main {
  padding: 20px;
  background: #f0f2f5;
}
</style>
