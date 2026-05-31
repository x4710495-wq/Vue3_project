<script setup>
import { computed, ref, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { View as ViewIcon } from '@element-plus/icons-vue'
import { loadEnabledCategories, loadUserServicesPage } from '@/data/servicesCatalog'
import { serviceCoverUrl } from '@/data/adminServicesStore'
import { loadUserBanners } from '@/data/homeBannersStore'
import { isApiError } from '@/api/http'
import { loadUserHomeTipsPage, tipCoverUrl } from '@/data/homeTipsStore'

const SLUG_ICON = {
  'deep-cleaning': 'vacuum',
  'daily-cleaning': 'broom',
  'appliance-repair': 'appliance',
}

const router = useRouter()
const route = useRoute()
const tipsData = ref([])
const tipsLoading = ref(false)
const featuredServices = ref([])
const servicesLoading = ref(false)

const banners = ref([])

async function loadBanners() {
  try {
    banners.value = await loadUserBanners()
  } catch (e) {
    banners.value = []
    if (isApiError(e)) {
      console.warn('加载轮播图失败:', e.message)
    }
  }
}

loadBanners()

const categories = ref([])

async function loadHomeCategories() {
  try {
    const rows = await loadEnabledCategories()
    categories.value = rows.map((c) => ({
      slug: String(c.id),
      title: c.name,
      description: '',
      icon: SLUG_ICON[String(c.id)] || 'vacuum',
      image: c.icon || '',
    }))
  } catch {
    categories.value = []
  }
}

loadHomeCategories()

async function loadFeaturedServices() {
  servicesLoading.value = true
  try {
    const data = await loadUserServicesPage({ page: 1, pageSize: 6 })
    featuredServices.value = data.rows
  } catch {
    featuredServices.value = []
  } finally {
    servicesLoading.value = false
  }
}

loadFeaturedServices()

async function loadTips() {
  tipsLoading.value = true
  try {
    const data = await loadUserHomeTipsPage({ page: 1, pageSize: 12 })
    tipsData.value = data.rows.map((t) => ({
      id: t.id,
      title: t.title,
      desc: t.intro,
      views: t.views,
      cover: t.cover,
    }))
  } catch (e) {
    tipsData.value = []
    if (isApiError(e)) console.warn('加载居家贴士失败:', e.message)
  } finally {
    tipsLoading.value = false
  }
}

loadTips()

watch(
  () => route.hash,
  () => scrollToHash(),
  { immediate: true },
)

function scrollToHash() {
  nextTick(() => {
    const h = route.hash
    if (h === '#section-categories') {
      document.getElementById('section-categories')?.scrollIntoView({ behavior: 'smooth' })
    } else if (h === '#section-services') {
      document.getElementById('section-services')?.scrollIntoView({ behavior: 'smooth' })
    } else if (h === '#section-tips') {
      document.getElementById('section-tips')?.scrollIntoView({ behavior: 'smooth' })
    }
  })
}

function goServiceCategory(slug) {
  router.push({ name: 'services', query: { category: slug } })
}

function goServiceDetail(id) {
  router.push({ name: 'service-detail', params: { id: String(id) } })
}

function viewAllServices() {
  router.push({ name: 'services' })
}

function goTip(id) {
  router.push({ name: 'tip-detail', params: { id } })
}

function viewMoreTips() {
  router.push({ name: 'home', hash: '#section-tips' }).then(() => {
    document.getElementById('section-tips')?.scrollIntoView({ behavior: 'smooth' })
  })
}

function tipImg(item) {
  return tipCoverUrl(item)
}

</script>

<template>
  <div class="home">
    <section class="home__hero" aria-label="活动轮播">
      <el-carousel v-if="banners.length" height="380px" indicator-position="outside" :interval="5200">
        <el-carousel-item v-for="b in banners" :key="b.id">
          <div class="hero-slide hero-slide--banner">
            <el-image :src="b.image" fit="cover" class="hero-slide__banner-img" />
            <div class="hero-slide__banner-mask" />
            <div class="hero-slide__content hero-slide__content--banner">
              <h2 class="hero-slide__title">家政服务平台</h2>
              <p class="hero-slide__sub">专业家政 · 贴心服务</p>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>    </section>

    <section id="section-categories" class="home__section">
      <h2 class="home__section-title">服务分类</h2>
      <div class="home__section-inner">
        <el-row :gutter="24" justify="center">
          <el-col v-for="c in categories" :key="c.slug" :xs="24" :sm="12" :md="8">
            <el-card class="cat-card" shadow="hover" @click="goServiceCategory(c.slug)">
              <div class="cat-card__icon" aria-hidden="true">
                <svg v-if="c.icon === 'vacuum'" class="cat-svg" viewBox="0 0 64 64">
                  <rect x="18" y="28" width="28" height="26" rx="4" fill="#eaf4ff" stroke="#409eff" stroke-width="2" />
                  <path
                    d="M32 28V14c8-2 14 2 16 10"
                    fill="none"
                    stroke="#409eff"
                    stroke-width="2.5"
                    stroke-linecap="round"
                  />
                  <circle cx="46" cy="12" r="5" fill="#67c23a" opacity="0.85" />
                </svg>
                <svg v-else-if="c.icon === 'broom'" class="cat-svg" viewBox="0 0 64 64">
                  <path d="M20 44 L44 20" stroke="#409eff" stroke-width="4" stroke-linecap="round" />
                  <path d="M16 48 L26 38" stroke="#79bbff" stroke-width="6" stroke-linecap="round" />
                  <path d="M42 22 L52 12" stroke="#a0cfff" stroke-width="5" stroke-linecap="round" />
                </svg>
                <svg v-else class="cat-svg" viewBox="0 0 64 64">
                  <rect x="14" y="22" width="20" height="28" rx="3" fill="#eaf4ff" stroke="#409eff" stroke-width="2" />
                  <rect x="34" y="26" width="18" height="24" rx="3" fill="#ecf5ff" stroke="#79bbff" stroke-width="2" />
                  <circle cx="24" cy="18" r="3" fill="#409eff" />
                  <circle cx="42" cy="20" r="2.5" fill="#67c23a" />
                </svg>
              </div>
              <h3 class="cat-card__title">{{ c.title }}</h3>
              <p class="cat-card__desc">{{ c.description }}</p>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </section>

    <section id="section-services" class="home__section">
      <div class="home__section-head">
        <h2 class="home__section-title home__section-title--flush">家政服务</h2>
        <el-link type="primary" :underline="false" class="home__section-more" @click="viewAllServices">
          查看全部 &gt;
        </el-link>
      </div>
      <div class="home__section-inner">
        <div v-loading="servicesLoading">
          <el-row v-if="featuredServices.length" :gutter="20">
            <el-col
              v-for="svc in featuredServices"
              :key="svc.id"
              :xs="24"
              :sm="12"
              :md="8"
            >
              <el-card class="svc-card" shadow="hover" @click="goServiceDetail(svc.id)">
                <div class="svc-card__img-wrap">
                  <el-image
                    :src="serviceCoverUrl(svc)"
                    fit="cover"
                    class="svc-card__img"
                    lazy
                  />
                </div>
                <div class="svc-card__body">
                  <h3 class="svc-card__title">{{ svc.title }}</h3>
                  <p class="svc-card__price">¥{{ Number(svc.price).toFixed(2) }}/{{ svc.unit || '次' }}</p>
                </div>
              </el-card>
            </el-col>
          </el-row>
          <el-empty v-else description="暂无家政服务" :image-size="80" />
        </div>
      </div>
    </section>

    <section id="section-tips" class="home__section home__section--tips">
      <div class="home__section-head">
        <h2 class="home__section-title home__section-title--flush">居家贴士</h2>
        <el-link type="primary" :underline="false" class="home__section-more" @click="viewMoreTips">
          查看全部 &gt;
        </el-link>
      </div>

      <div class="home__section-inner">
        <div v-loading="tipsLoading">
          <el-row v-if="tipsData.length" :gutter="20">
            <el-col v-for="item in tipsData" :key="item.id" :xs="24" :sm="12" :md="8">
                <el-card class="tip-card" shadow="hover" @click="goTip(item.id)">
                  <div class="tip-card__img-wrap">
                    <el-image :src="tipImg(item)" fit="cover" class="tip-card__img" lazy />
                  </div>
                  <div class="tip-card__body">
                    <h3 class="tip-card__title">{{ item.title }}</h3>
                    <p class="tip-card__desc">{{ item.desc }}</p>
                    <div class="tip-card__meta">
                      <el-icon><ViewIcon /></el-icon>
                      <span>{{ item.views }} 次浏览</span>
                    </div>
                  </div>
                </el-card>
              </el-col>
          </el-row>
          <el-empty v-else description="暂无居家贴士" :image-size="80" />
        </div>
      </div>
    </section>

    <footer class="home__footer">
      <p class="home__footer-slogan">专业的家政服务平台，为您提供优质的家政服务体验</p>
      <nav class="home__footer-nav" aria-label="页脚导航">
        <RouterLink :to="{ name: 'home' }">首页</RouterLink>
        <span class="home__footer-sep">|</span>
        <RouterLink :to="{ name: 'services' }">家政服务</RouterLink>
        <span class="home__footer-sep">|</span>
        <RouterLink :to="{ name: 'home', hash: '#section-tips' }">居家贴士</RouterLink>
      </nav>
    </footer>
  </div>
</template>

<style scoped>
.home__hero {
  background: #f0f2f5;
  padding-bottom: 12px;
}

.hero-slide {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: #fff;
}

.hero-slide--banner {
  cursor: pointer;
}

.hero-slide__banner-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.hero-slide__banner-img :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-slide__banner-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(15, 40, 64, 0.15) 0%,
    rgba(15, 40, 64, 0.55) 100%
  );
  z-index: 1;
}

.hero-slide__content--banner {
  position: absolute;
  left: 50%;
  bottom: 48px;
  transform: translateX(-50%);
  z-index: 2;
  width: 100%;
}

.hero-slide__bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(145deg, #132a4a 0%, #0f2840 42%, #1a3d6a 100%);
  opacity: 1;
}

.hero-slide__drops {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.hero-slide__drop {
  position: absolute;
  width: 22px;
  height: 32px;
  background: radial-gradient(circle at 35% 25%, #e8f4ff 0%, #b3d8ff 40%, #79bbff 100%);
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  opacity: 0.55;
  left: 18%;
  top: 38%;
}

.hero-slide__drop--r {
  left: auto;
  right: 18%;
  top: 36%;
  opacity: 0.45;
}

.hero-slide__content {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 0 24px;
  max-width: 720px;
}

.hero-slide__title-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 12px;
}

.hero-slide__drop--inline {
  position: relative;
  left: auto;
  top: auto;
  right: auto;
  width: 18px;
  height: 26px;
  opacity: 0.75;
  flex-shrink: 0;
}

.hero-slide__title {
  margin: 0;
  font-size: clamp(1.75rem, 4vw, 2.25rem);
  font-weight: 700;
  letter-spacing: 0.06em;
}

.hero-slide__sub {
  margin: 0 0 20px;
  font-size: 1.05rem;
  opacity: 0.92;
}

.hero-slide__caption {
  margin: 0;
  font-size: 0.95rem;
  opacity: 0.75;
}

.hero-slide__tag {
  position: absolute;
  left: 24px;
  bottom: 28px;
  z-index: 2;
  padding: 6px 14px;
  font-size: 0.85rem;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 6px;
  backdrop-filter: blur(6px);
}

.home__hero :deep(.el-carousel__indicators--outside) {
  margin-top: 8px;
}

.home__hero :deep(.el-carousel__indicator button) {
  background-color: rgba(255, 255, 255, 0.35);
}

.home__hero :deep(.el-carousel__indicator.is-active button) {
  background-color: #fff;
}

.home__section {
  padding: 48px 20px 56px;
}

.home__section--tips {
  padding-top: 32px;
  background: #fafcff;
  border-top: 1px solid #eef1f6;
}

.home__section-title {
  margin: 0 0 32px;
  text-align: center;
  font-size: 1.35rem;
  font-weight: 700;
  color: #303133;
}

.home__section-title--flush {
  margin-bottom: 0;
}

.home__section-head {
  max-width: 1200px;
  margin: 0 auto 20px;
  padding: 0 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.home__section-more {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.9rem;
}

.svc-card {
  border-radius: 10px;
  margin-bottom: 20px;
  cursor: pointer;
  overflow: hidden;
  border: 1px solid #ebeef5;
}

.svc-card :deep(.el-card__body) {
  padding: 0;
}

.svc-card__img-wrap {
  height: 160px;
  overflow: hidden;
  background: #f0f2f5;
}

.svc-card__img {
  width: 100%;
  height: 160px;
  display: block;
}

.svc-card__body {
  padding: 14px 16px 16px;
}

.svc-card__title {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 600;
  color: #303133;
}

.svc-card__price {
  margin: 0;
  font-size: 0.95rem;
  color: #f56c6c;
  font-weight: 600;
}

.home__section-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.cat-card {
  border-radius: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  text-align: center;
  border: 1px solid #ebeef5;
  transition: transform 0.2s ease;
}

.cat-card:hover {
  transform: translateY(-2px);
}

.cat-card :deep(.el-card__body) {
  padding: 28px 20px 32px;
}

.cat-card__icon {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.cat-svg {
  width: 72px;
  height: 72px;
}

.cat-card__title {
  margin: 0 0 12px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #303133;
}

.cat-card__desc {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.55;
  color: #606266;
  text-align: left;
}

.tips-tabs :deep(.el-tabs__nav-wrap) {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
}

.tips-tabs :deep(.el-tabs__nav-scroll) {
  display: flex;
  justify-content: center;
}

.tip-card {
  border-radius: 10px;
  margin-bottom: 20px;
  cursor: pointer;
  overflow: hidden;
  border: 1px solid #ebeef5;
}

.tip-card :deep(.el-card__body) {
  padding: 0;
}

.tip-card__img-wrap {
  height: 160px;
  overflow: hidden;
  background: #f0f2f5;
}

.tip-card__img {
  width: 100%;
  height: 160px;
  display: block;
}

.tip-card__body {
  padding: 14px 16px 16px;
}

.tip-card__title {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 600;
  color: #303133;
}

.tip-card__desc {
  margin: 0 0 12px;
  font-size: 0.88rem;
  color: #909399;
  line-height: 1.45;
}

.tip-card__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: #909399;
}

.home__footer {
  padding: 36px 20px 48px;
  text-align: center;
  background: #fff;
  border-top: 1px solid #ebeef5;
}

.home__footer-slogan {
  margin: 0 0 12px;
  font-size: 0.88rem;
  color: #909399;
}

.home__footer-nav {
  font-size: 0.88rem;
  color: #909399;
}

.home__footer-nav a {
  color: #909399;
  text-decoration: none;
}

.home__footer-nav a:hover {
  color: #409eff;
}

.home__footer-sep {
  margin: 0 10px;
  color: #dcdfe6;
}
</style>
