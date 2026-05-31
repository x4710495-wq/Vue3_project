<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { House, Headset, CreditCard, Document } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const activeMenu = computed(() => route.path)

const defaultOpeneds = ['service', 'finance', 'content']

const staffRoutes = new Set([
  '/staff/home',
  '/staff/cert',
  '/staff/service-categories',
  '/staff/services',
  '/staff/service-orders',
  '/staff/service-reviews',
  '/staff/withdrawals',
  '/staff/home-tips',
])

function onMenuSelect(index) {
  if (staffRoutes.has(index)) {
    router.push(index)
    return
  }
  ElMessage.info('功能开发中，敬请期待')
}
</script>

<template>
  <div class="staff-sidebar">
    <div class="staff-sidebar__brand">家政服务平台</div>
    <el-menu
      :default-active="activeMenu"
      :default-openeds="defaultOpeneds"
      background-color="#304156"
      text-color="rgba(255, 255, 255, 0.72)"
      active-text-color="#ffffff"
      class="staff-sidebar__menu"
      @select="onMenuSelect"
    >
      <el-menu-item index="/staff/home">
        <el-icon><House /></el-icon>
        <span>首页</span>
      </el-menu-item>

      <el-sub-menu index="service">
        <template #title>
          <el-icon><Headset /></el-icon>
          <span>服务管理</span>
        </template>
        <el-menu-item index="/staff/service-categories">服务分类</el-menu-item>
        <el-menu-item index="/staff/services">家政服务</el-menu-item>
        <el-menu-item index="/staff/service-orders">服务预约订单</el-menu-item>
        <el-menu-item index="/staff/service-reviews">服务评价</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="finance">
        <template #title>
          <el-icon><CreditCard /></el-icon>
          <span>财务管理</span>
        </template>
        <el-menu-item index="/staff/withdrawals">提现记录</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="content">
        <template #title>
          <el-icon><Document /></el-icon>
          <span>内容管理</span>
        </template>
        <el-menu-item index="/staff/home-tips">居家贴士</el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<style scoped>
.staff-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #304156;
}

.staff-sidebar__brand {
  flex-shrink: 0;
  padding: 18px 16px;
  font-size: 1.05rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.02em;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.staff-sidebar__menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
}

.staff-sidebar__menu:not(.el-menu--collapse) {
  width: 220px;
}

.staff-sidebar__menu :deep(.el-menu-item.is-active) {
  background-color: #409eff !important;
  color: #fff !important;
}

.staff-sidebar__menu :deep(.el-sub-menu__title:hover),
.staff-sidebar__menu :deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.06) !important;
}

.staff-sidebar__menu :deep(.el-sub-menu .el-menu-item) {
  background-color: #263445 !important;
  min-width: auto;
}

.staff-sidebar__menu :deep(.el-sub-menu .el-menu-item.is-active) {
  background-color: #409eff !important;
}
</style>
