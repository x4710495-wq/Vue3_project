<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  House,
  Setting,
  Headset,
  User,
  CreditCard,
  Document,
  Tools,
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const activeMenu = computed(() => route.path)

const defaultOpeneds = ['ops', 'service', 'provider', 'finance', 'content', 'system']

const adminRoutes = new Set([
  '/admin/dashboard',
  '/admin/service-categories',
  '/admin/services',
  '/admin/service-orders',
  '/admin/service-reviews',
  '/admin/service-favorites',
  '/admin/providers',
  '/admin/provider-cert',
  '/admin/recharge-records',
  '/admin/withdrawal-records',
  '/admin/home-tips',
  '/admin/managers',
  '/admin/users',
  '/admin/banners',
  '/admin/notices',
])

function onMenuSelect(index) {
  if (adminRoutes.has(index)) {
    router.push(index)
    return
  }
  ElMessage.info('功能开发中，敬请期待')
}
</script>

<template>
  <div class="admin-sidebar">
    <div class="admin-sidebar__brand">家政服务平台</div>
    <el-menu
      :default-active="activeMenu"
      :default-openeds="defaultOpeneds"
      background-color="#001529"
      text-color="rgba(255, 255, 255, 0.65)"
      active-text-color="#ffffff"
      class="admin-sidebar__menu"
      @select="onMenuSelect"
    >
      <el-menu-item index="/admin/dashboard">
        <el-icon><House /></el-icon>
        <span>首页</span>
      </el-menu-item>

      <el-sub-menu index="ops">
        <template #title>
          <el-icon><Setting /></el-icon>
          <span>运营管理</span>
        </template>
        <el-menu-item index="/admin/users">用户管理</el-menu-item>
        <el-menu-item index="/admin/banners">Banner管理</el-menu-item>
        <el-menu-item index="/admin/notices">通知管理</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="service">
        <template #title>
          <el-icon><Headset /></el-icon>
          <span>服务管理</span>
        </template>
        <el-menu-item index="/admin/service-categories">服务分类</el-menu-item>
        <el-menu-item index="/admin/services">家政服务</el-menu-item>
        <el-menu-item index="/admin/service-orders">服务预约订单</el-menu-item>
        <el-menu-item index="/admin/service-reviews">服务评价</el-menu-item>
        <el-menu-item index="/admin/service-favorites">服务收藏</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="provider">
        <template #title>
          <el-icon><User /></el-icon>
          <span>服务者管理</span>
        </template>
        <el-menu-item index="/admin/providers">家政服务者</el-menu-item>
        <el-menu-item index="/admin/provider-cert">服务者认证</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="finance">
        <template #title>
          <el-icon><CreditCard /></el-icon>
          <span>财务管理</span>
        </template>
        <el-menu-item index="/admin/recharge-records">充值记录</el-menu-item>
        <el-menu-item index="/admin/withdrawal-records">提现记录</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="content">
        <template #title>
          <el-icon><Document /></el-icon>
          <span>内容管理</span>
        </template>
        <el-menu-item index="/admin/home-tips">居家贴士</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="system">
        <template #title>
          <el-icon><Tools /></el-icon>
          <span>系统管理</span>
        </template>
        <el-menu-item index="/admin/managers">管理员管理</el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<style scoped>
.admin-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #001529;
}

.admin-sidebar__brand {
  flex-shrink: 0;
  padding: 18px 16px;
  font-size: 1.05rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.02em;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.admin-sidebar__menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
}

.admin-sidebar__menu:not(.el-menu--collapse) {
  width: 220px;
}

.admin-sidebar__menu :deep(.el-menu-item.is-active) {
  background-color: #409eff !important;
  color: #fff !important;
}

.admin-sidebar__menu :deep(.el-sub-menu__title:hover),
.admin-sidebar__menu :deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.06) !important;
}

.admin-sidebar__menu :deep(.el-sub-menu .el-menu-item) {
  background-color: #000c17 !important;
  min-width: auto;
}

.admin-sidebar__menu :deep(.el-sub-menu .el-menu-item.is-active) {
  background-color: #409eff !important;
}
</style>
