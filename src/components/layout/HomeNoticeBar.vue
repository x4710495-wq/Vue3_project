<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Bell, Close } from '@element-plus/icons-vue'
import { homeNoticesVersion, loadUserAnnouncements } from '@/data/homeNoticesStore'

const DISMISS_KEY = 'hk_notice_bar_dismissed'
const MARQUEE_LIMIT = 5

const hidden = ref(sessionStorage.getItem(DISMISS_KEY) === '1')
const index = ref(0)
const notices = ref([])
const loading = ref(false)
let timer = null

const visible = computed(() => !hidden.value && notices.value.length > 0)

const currentText = computed(() => {
  const list = notices.value
  if (!list.length) return ''
  const item = list[index.value % list.length]
  const title = item.title?.trim()
  const body = item.content?.trim()
  if (title && body && !body.startsWith(title)) {
    return `${title}：${body}`
  }
  return body || title
})

async function fetchNotices() {
  loading.value = true
  try {
    notices.value = await loadUserAnnouncements({ limit: MARQUEE_LIMIT })
    if (index.value >= notices.value.length) index.value = 0
  } catch {
    notices.value = []
  } finally {
    loading.value = false
  }
}

function next() {
  if (notices.value.length <= 1) return
  index.value = (index.value + 1) % notices.value.length
}

function startTimer() {
  stopTimer()
  if (notices.value.length <= 1) return
  timer = window.setInterval(next, 5000)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function onDismiss() {
  hidden.value = true
  sessionStorage.setItem(DISMISS_KEY, '1')
}

watch(
  () => homeNoticesVersion.value,
  () => {
    if (!hidden.value) fetchNotices()
  },
)

watch(
  notices,
  () => {
    startTimer()
  },
  { deep: true },
)

onMounted(() => {
  fetchNotices().then(() => startTimer())
})

onUnmounted(() => stopTimer())
</script>

<template>
  <div v-if="visible" class="home-notice-bar" role="status" aria-live="polite">
    <el-icon class="home-notice-bar__icon" :size="16"><Bell /></el-icon>
    <div class="home-notice-bar__track">
      <transition name="home-notice-fade" mode="out-in">
        <p :key="index" class="home-notice-bar__text">{{ currentText }}</p>
      </transition>
    </div>
    <button type="button" class="home-notice-bar__close" aria-label="关闭公告" @click="onDismiss">
      <el-icon :size="14"><Close /></el-icon>
    </button>
  </div>
</template>

<style scoped>
.home-notice-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  padding: 6px 16px;
  background: #ecf5ff;
  border-bottom: 1px solid #d9ecff;
  color: #409eff;
  font-size: 0.875rem;
}

.home-notice-bar__icon {
  flex-shrink: 0;
  color: #409eff;
}

.home-notice-bar__track {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.home-notice-bar__text {
  margin: 0;
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.home-notice-bar__close {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border: none;
  background: transparent;
  color: #909399;
  cursor: pointer;
  border-radius: 4px;
}

.home-notice-bar__close:hover {
  color: #606266;
  background: rgba(0, 0, 0, 0.04);
}

.home-notice-fade-enter-active,
.home-notice-fade-leave-active {
  transition: opacity 0.35s ease;
}

.home-notice-fade-enter-from,
.home-notice-fade-leave-to {
  opacity: 0;
}
</style>
