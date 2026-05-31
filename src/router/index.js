import { createRouter, createWebHistory } from 'vue-router'
import { getAuthUser } from '@/composables/useAuth'
import { getAdminUser } from '@/composables/useAdminAuth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { title: '登录', public: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { title: '注册', public: true },
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('@/views/admin/AdminLoginView.vue'),
      meta: { title: '后台登录', public: true, adminArea: true },
    },
    {
      path: '/staff',
      component: () => import('@/layouts/StaffLayout.vue'),
      meta: { requiresAdminAuth: true, staffArea: true },
      redirect: '/staff/home',
      children: [
        {
          path: 'home',
          name: 'staff-home',
          component: () => import('@/views/staff/StaffHomeView.vue'),
          meta: {
            title: '首页',
            staffArea: true,
            breadcrumb: ['管理后台', '首页'],
          },
        },
        {
          path: 'cert',
          name: 'staff-cert',
          component: () => import('@/views/staff/StaffCertView.vue'),
          meta: {
            title: '实名认证',
            staffArea: true,
            breadcrumb: ['管理后台', '实名认证'],
          },
        },
        {
          path: 'services',
          name: 'staff-services',
          component: () => import('@/views/staff/StaffServicesView.vue'),
          meta: {
            title: '家政服务',
            staffArea: true,
            breadcrumb: ['管理后台', '家政服务'],
          },
        },
        {
          path: 'service-categories',
          name: 'staff-service-categories',
          component: () => import('@/views/staff/StaffServiceCategoriesView.vue'),
          meta: {
            title: '服务分类',
            staffArea: true,
            breadcrumb: ['管理后台', '服务分类'],
          },
        },
        {
          path: 'service-orders',
          name: 'staff-service-orders',
          component: () => import('@/views/staff/StaffServiceOrdersView.vue'),
          meta: {
            title: '服务预约订单',
            staffArea: true,
            breadcrumb: ['管理后台', '服务预约订单'],
          },
        },
        {
          path: 'service-reviews',
          name: 'staff-service-reviews',
          component: () => import('@/views/staff/StaffServiceReviewsView.vue'),
          meta: {
            title: '服务评价',
            staffArea: true,
            breadcrumb: ['管理后台', '服务评价'],
          },
        },
        {
          path: 'withdrawals',
          name: 'staff-withdrawals',
          component: () => import('@/views/staff/StaffWithdrawalRecordsView.vue'),
          meta: {
            title: '提现记录',
            staffArea: true,
            breadcrumb: ['管理后台', '提现记录'],
          },
        },
        {
          path: 'home-tips',
          name: 'staff-home-tips',
          component: () => import('@/views/staff/StaffHomeTipsView.vue'),
          meta: {
            title: '居家贴士',
            staffArea: true,
            breadcrumb: ['管理后台', '居家贴士'],
          },
        },
      ],
    },
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAdminAuth: true, adminArea: true },
      redirect: '/admin/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: () => import('@/views/admin/AdminDashboardView.vue'),
          meta: {
            title: '首页',
            adminArea: true,
            breadcrumb: ['管理后台', '首页'],
          },
        },
        {
          path: 'service-categories',
          name: 'admin-service-categories',
          component: () => import('@/views/admin/AdminServiceCategoriesView.vue'),
          meta: {
            title: '服务分类',
            adminArea: true,
            breadcrumb: ['管理后台', '服务分类'],
          },
        },
        {
          path: 'services',
          name: 'admin-services',
          component: () => import('@/views/admin/AdminServicesView.vue'),
          meta: {
            title: '家政服务',
            adminArea: true,
            breadcrumb: ['管理后台', '家政服务'],
          },
        },
        {
          path: 'service-orders',
          name: 'admin-service-orders',
          component: () => import('@/views/admin/AdminServiceOrdersView.vue'),
          meta: {
            title: '服务预约订单',
            adminArea: true,
            breadcrumb: ['管理后台', '服务预约订单'],
          },
        },
        {
          path: 'service-reviews',
          name: 'admin-service-reviews',
          component: () => import('@/views/admin/AdminServiceReviewsView.vue'),
          meta: {
            title: '服务评价',
            adminArea: true,
            breadcrumb: ['管理后台', '服务评价'],
          },
        },
        {
          path: 'service-favorites',
          name: 'admin-service-favorites',
          component: () => import('@/views/admin/AdminServiceFavoritesView.vue'),
          meta: {
            title: '服务收藏',
            adminArea: true,
            breadcrumb: ['管理后台', '服务收藏'],
          },
        },
        {
          path: 'providers',
          name: 'admin-providers',
          component: () => import('@/views/admin/AdminServiceProvidersView.vue'),
          meta: {
            title: '家政服务者',
            adminArea: true,
            breadcrumb: ['管理后台', '家政服务者'],
          },
        },
        {
          path: 'provider-cert',
          name: 'admin-provider-cert',
          component: () => import('@/views/admin/AdminProviderCertView.vue'),
          meta: {
            title: '服务者认证',
            adminArea: true,
            breadcrumb: ['管理后台', '服务者认证'],
          },
        },
        {
          path: 'recharge-records',
          name: 'admin-recharge-records',
          component: () => import('@/views/admin/AdminRechargeRecordsView.vue'),
          meta: {
            title: '充值记录',
            adminArea: true,
            breadcrumb: ['管理后台', '充值记录'],
          },
        },
        {
          path: 'withdrawal-records',
          name: 'admin-withdrawal-records',
          component: () => import('@/views/admin/AdminWithdrawalRecordsView.vue'),
          meta: {
            title: '提现记录',
            adminArea: true,
            breadcrumb: ['管理后台', '提现记录'],
          },
        },
        {
          path: 'home-tips',
          name: 'admin-home-tips',
          component: () => import('@/views/admin/AdminHomeTipsView.vue'),
          meta: {
            title: '居家贴士',
            adminArea: true,
            breadcrumb: ['管理后台', '居家贴士'],
          },
        },
        {
          path: 'managers',
          name: 'admin-managers',
          component: () => import('@/views/admin/AdminManagersView.vue'),
          meta: {
            title: '管理员管理',
            adminArea: true,
            breadcrumb: ['管理后台', '管理员管理'],
          },
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('@/views/admin/AdminUsersView.vue'),
          meta: {
            title: '用户管理',
            adminArea: true,
            breadcrumb: ['管理后台', '用户管理'],
          },
        },
        {
          path: 'banners',
          name: 'admin-banners',
          component: () => import('@/views/admin/AdminBannersView.vue'),
          meta: {
            title: 'Banner管理',
            adminArea: true,
            breadcrumb: ['管理后台', 'Banner管理'],
          },
        },
        {
          path: 'notices',
          name: 'admin-notices',
          component: () => import('@/views/admin/AdminNoticesView.vue'),
          meta: {
            title: '通知管理',
            adminArea: true,
            breadcrumb: ['管理后台', '通知管理'],
          },
        },
      ],
    },
    {
      path: '/',
      component: () => import('@/layouts/MainLayout.vue'),
      meta: { requiresAuth: true },
      redirect: '/home',
      children: [
        {
          path: 'home',
          name: 'home',
          component: () => import('@/views/HomeView.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'services/booking/:id',
          name: 'service-booking',
          component: () => import('@/views/ServiceBookingView.vue'),
          meta: { title: '填写预约' },
        },
        {
          path: 'services/detail/:id',
          name: 'service-detail',
          component: () => import('@/views/ServiceDetailView.vue'),
          meta: { title: '服务详情' },
        },
        {
          path: 'services',
          name: 'services',
          component: () => import('@/views/ServicesView.vue'),
          meta: { title: '家政服务' },
        },
        {
          path: 'orders',
          name: 'orders',
          component: () => import('@/views/OrdersView.vue'),
          meta: { title: '我的订单' },
        },
        {
          path: 'orders/review/:id',
          name: 'order-review',
          component: () => import('@/views/OrderReviewView.vue'),
          meta: { title: '服务评价' },
        },
        {
          path: 'orders/detail/:id',
          name: 'order-detail',
          component: () => import('@/views/OrderDetailView.vue'),
          meta: { title: '订单详情' },
        },
        {
          path: 'favorites',
          name: 'favorites',
          component: () => import('@/views/FavoritesView.vue'),
          meta: { title: '我的收藏' },
        },
        {
          path: 'wallet',
          name: 'wallet',
          component: () => import('@/views/WalletRechargeView.vue'),
          meta: { title: '账户充值' },
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/views/ProfileView.vue'),
          meta: { title: '个人信息' },
        },
        {
          path: 'tips/:id',
          name: 'tip-detail',
          component: () => import('@/views/TipDetailView.vue'),
          meta: { title: '居家贴士' },
          beforeEnter: (to) => {
            if (to.params.id === 'all') {
              return { name: 'services' }
            }
            return true
          },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const isStaffArea = to.matched.some((record) => record.meta.staffArea)
  const isAdminArea = to.matched.some((record) => record.meta.adminArea)

  if (isStaffArea) {
    const adminUser = getAdminUser()
    const requiresAuth = to.matched.some((record) => record.meta.requiresAdminAuth)
    if (requiresAuth && !adminUser) {
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
    if (adminUser?.role === 'admin') {
      return { name: 'admin-dashboard' }
    }
    if (adminUser && to.name === 'admin-login') {
      return { name: 'staff-home' }
    }
    return true
  }

  if (isAdminArea) {
    const adminUser = getAdminUser()
    const requiresAdmin = to.matched.some((record) => record.meta.requiresAdminAuth)
    if (requiresAdmin && !adminUser) {
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
    if (adminUser?.role === 'staff') {
      return { name: 'staff-home' }
    }
    if (adminUser && to.name === 'admin-login') {
      return { name: 'admin-dashboard' }
    }
    return true
  }

  const user = getAuthUser()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  if (requiresAuth && !user) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (user && (to.name === 'login' || to.name === 'register')) {
    return { name: 'home' }
  }
  return true
})

router.afterEach((to) => {
  if (to.name === 'service-detail' || to.name === 'service-booking' || to.name === 'tip-detail') return
  const isStaffArea = to.matched.some((record) => record.meta.staffArea)
  const isAdminArea = to.matched.some((record) => record.meta.adminArea)
  const base = isStaffArea || isAdminArea ? '家政服务平台后台' : '家政服务平台'
  const titleMeta = [...to.matched].reverse().find((r) => r.meta?.title)?.meta?.title
  document.title = titleMeta ? `${titleMeta} · ${base}` : base
})

export default router
