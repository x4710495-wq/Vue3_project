<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowDown,
  User,
  Document,
  Star,
  Wallet,
  SwitchButton,
} from '@element-plus/icons-vue'
import { getAuthUser } from '@/composables/useAuth'
import { profileVersion, getProfile } from '@/data/profileStore'
import { apiLogout } from '@/services/authUser'
import { resolveMediaUrl } from '@/utils/media'

const router = useRouter()
const route = useRoute()

const activeMenu = ref('home')

function syncMenuFromRoute() {
  if (route.name === 'services' || route.name === 'service-detail' || route.name === 'service-booking') {
    activeMenu.value = 'services'
    return
  }
  if (route.name !== 'home') {
    activeMenu.value = ''
    return
  }
  const h = route.hash
  if (h === '#section-categories') activeMenu.value = 'services'
  else if (h === '#section-tips') activeMenu.value = 'tips'
  else activeMenu.value = 'home'
}

watch(
  () => [route.fullPath, route.name, route.hash],
  () => syncMenuFromRoute(),
  { immediate: true },
)

const displayName = computed(() => {
  profileVersion.value
  const auth = getAuthUser()
  if (!auth) return '用户'
  const nick = getProfile().nickname
  return (nick && String(nick).trim()) || auth.username
})

const avatarUrl = computed(() => {
  profileVersion.value
  const auth = getAuthUser()
  return resolveMediaUrl(auth?.avatar || getProfile().avatar)
})

function onMenuSelect(key) {
  if (key === 'home') {
    activeMenu.value = 'home'
    router.push({ name: 'home' }).then(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
    return
  }
  if (key === 'services') {
    activeMenu.value = 'services'
    router.push({ name: 'services' })
    return
  }
  if (key === 'tips') {
    activeMenu.value = 'tips'
    router.push({ name: 'home', hash: '#section-tips' }).then(() => {
      document.getElementById('section-tips')?.scrollIntoView({ behavior: 'smooth' })
    })
  }
}

function onUserCommand(cmd) {
  if (cmd === 'logout') {
    apiLogout()
    router.push({ name: 'login' })
    return
  }
  if (cmd === 'orders') {
    router.push({ name: 'orders' })
    return
  }
  if (cmd === 'favorites') {
    router.push({ name: 'favorites' })
    return
  }
  if (cmd === 'wallet') {
    router.push({ name: 'wallet' })
    return
  }
  if (cmd === 'profile') {
    router.push({ name: 'profile' })
    return
  }
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner">
      <RouterLink class="app-header__brand" :to="{ name: 'home' }" @click="activeMenu = 'home'">
        <span class="app-header__logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="32" height="32" fill="none">
            <path
              d="M6 18c0-5 4-9 10-9s10 4 10 9-4 9-10 9S6 23 6 18z"
              stroke="#14b8a6"
              stroke-width="2.2"
              fill="#ccfbf1"
            />
            <path d="M16 6l3 5h-6l3-5z" fill="#14b8a6" />
            <circle cx="22" cy="12" r="2" fill="#2dd4bf" />
          </svg>
        </span>
        <span class="app-header__title">家政服务平台</span>
      </RouterLink>

      <el-menu
        :key="`${route.name}-${activeMenu}`"
        class="app-header__menu"
        mode="horizontal"
        :ellipsis="false"
        :default-active="activeMenu || undefined"
        background-color="#ffffff"
        text-color="#303133"
        active-text-color="#409eff"
        :router="false"
        @select="onMenuSelect"
      >
        <el-menu-item index="home">首页</el-menu-item>
        <el-menu-item index="services">家政服务</el-menu-item>
        <el-menu-item index="tips">居家贴士</el-menu-item>
      </el-menu>

      <div class="app-header__spacer" />

      <el-dropdown trigger="click" placement="bottom-end" @command="onUserCommand">
        <span class="app-header__user">
          <el-avatar :size="36" :src="avatarUrl || undefined" class="app-header__avatar">
            {{ displayName.slice(0, 2) }}
          </el-avatar>
          <span class="app-header__name">{{ displayName }}</span>
          <el-icon class="app-header__caret"><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <span class="app-header__dd-item">
                <el-icon><User /></el-icon>
                个人信息
              </span>
            </el-dropdown-item>
            <el-dropdown-item command="orders">
              <span class="app-header__dd-item">
                <el-icon><Document /></el-icon>
                我的订单
              </span>
            </el-dropdown-item>
            <el-dropdown-item command="favorites">
              <span class="app-header__dd-item">
                <el-icon><Star /></el-icon>
                我的收藏
              </span>
            </el-dropdown-item>
            <el-dropdown-item command="wallet">
              <span class="app-header__dd-item">
                <el-icon><Wallet /></el-icon>
                账户充值
              </span>
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <span class="app-header__dd-item">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 200;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.app-header__inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.app-header__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: inherit;
  flex-shrink: 0;
  margin-right: 12px;
}

.app-header__title {
  font-weight: 600;
  font-size: 1.05rem;
  color: #303133;
  white-space: nowrap;
}

.app-header__menu {
  flex: 0 1 auto;
  border-bottom: none !important;
  --el-menu-horizontal-height: 60px;
}

.app-header__menu :deep(.el-menu-item) {
  font-weight: 500;
  border-bottom: none !important;
}

.app-header__menu :deep(.el-menu-item.is-active) {
  background: #ecf5ff !important;
  border-radius: 8px;
  color: #409eff !important;
}

.app-header__spacer {
  flex: 1;
  min-width: 8px;
}

.app-header__user {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 4px 4px 8px;
  border-radius: 8px;
  outline: none;
}

.app-header__user:hover {
  background: #f5f7fa;
}

.app-header__avatar {
  flex-shrink: 0;
  background: linear-gradient(135deg, #67c23a, #409eff);
  color: #fff;
  font-size: 13px;
}

.app-header__name {
  font-size: 0.95rem;
  color: #303133;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-header__caret {
  color: #909399;
  font-size: 12px;
}

.app-header__dd-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
