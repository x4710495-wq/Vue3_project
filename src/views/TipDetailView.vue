<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { View as ViewIcon } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { loadUserHomeTipDetail, tipCoverUrl } from '@/data/homeTipsStore'

const route = useRoute()
const router = useRouter()

const tip = ref(null)
const loading = ref(false)
const loadError = ref('')

const tipId = computed(() => (typeof route.params.id === 'string' ? route.params.id : ''))

watch(
  () => route.params.id,
  (id) => {
    if (id === 'all') {
      router.replace({ name: 'services' })
    }
  },
  { immediate: true },
)

async function fetchTip() {
  const id = tipId.value
  if (!id || id === 'all') {
    tip.value = null
    return
  }
  loading.value = true
  loadError.value = ''
  try {
    tip.value = await loadUserHomeTipDetail(id)
  } catch (e) {
    tip.value = null
    loadError.value = isApiError(e) ? e.message : '加载失败'
    if (isApiError(e)) ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

watch(tipId, () => fetchTip(), { immediate: true })

watch(
  () => [tip.value?.title, route.params.id],
  () => {
    const base = '家政服务平台'
    if (tip.value?.title) document.title = `${tip.value.title} · ${base}`
    else document.title = `贴士未找到 · ${base}`
  },
  { immediate: true },
)

function goBack() {
  router.push({ name: 'home', hash: '#section-tips' })
}
</script>

<template>
  <div v-if="loading && !tip" v-loading="true" class="tip-detail tip-detail--loading" />
  <div v-else-if="tip" class="tip-detail">
    <div class="tip-detail__inner">
      <el-button class="tip-detail__back" @click="goBack">返回</el-button>

      <article class="tip-detail__article">
        <h1 class="tip-detail__title">{{ tip.title }}</h1>
        <div class="tip-detail__meta">
          <span class="tip-detail__views">
            <el-icon><ViewIcon /></el-icon>
            {{ tip.views }} 次浏览
          </span>
          <span class="tip-detail__date">{{ tip.publishedAt }}</span>
        </div>

        <div class="tip-detail__img-wrap">
          <el-image :src="tipCoverUrl(tip)" fit="cover" class="tip-detail__img" />
        </div>

        <div
          v-if="tip.content"
          class="tip-detail__body tip-detail__body--html"
          v-html="tip.content"
        />
        <div v-else class="tip-detail__body">
          <p v-for="(para, i) in tip.paragraphs" :key="i" class="tip-detail__para">{{ para }}</p>
        </div>
      </article>
    </div>
  </div>

  <div v-else class="tip-detail tip-detail--empty">
    <div class="tip-detail__inner">
      <el-result icon="warning" :title="loadError || '未找到该贴士'" sub-title="请返回首页重新选择。">
        <template #extra>
          <el-button type="primary" @click="goBack">返回首页贴士</el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<style scoped>
.tip-detail {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 48px;
}

.tip-detail--loading {
  min-height: 320px;
}

.tip-detail__inner {
  max-width: 800px;
  margin: 0 auto;
}

.tip-detail__back {
  margin-bottom: 20px;
}

.tip-detail__article {
  background: #fff;
  border-radius: 8px;
  padding: 28px 32px 36px;
  border: 1px solid #ebeef5;
}

.tip-detail__title {
  margin: 0 0 12px;
  font-size: 1.5rem;
  font-weight: 700;
  color: #303133;
  line-height: 1.4;
}

.tip-detail__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  margin-bottom: 20px;
  font-size: 0.875rem;
  color: #909399;
}

.tip-detail__views {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.tip-detail__img-wrap {
  margin-bottom: 24px;
  border-radius: 8px;
  overflow: hidden;
}

.tip-detail__img {
  width: 100%;
  max-height: 360px;
  display: block;
}

.tip-detail__body--html {
  line-height: 1.8;
  color: #606266;
  font-size: 0.95rem;
}

.tip-detail__body--html :deep(p) {
  margin: 0 0 1em;
}

.tip-detail__para {
  margin: 0 0 1em;
  line-height: 1.8;
  color: #606266;
}

.tip-detail--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}
</style>
