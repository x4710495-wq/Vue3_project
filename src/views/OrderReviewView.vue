<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import OrderPageSections from '@/components/orders/OrderPageSections.vue'
import { loadUserOrderDetail } from '@/data/ordersStore'
import { isApiError } from '@/api/http'
import { uploadFile } from '@/api/upload'
import { getOrderReview, saveOrderReview } from '@/data/orderReviewsStore'
import { ensureUserSession } from '@/services/authUser'
import { resolveEvaluationImageUrl } from '@/utils/evaluationMapper'

const route = useRoute()
const router = useRouter()

const orderId = computed(() => (typeof route.params.id === 'string' ? route.params.id : ''))
const order = ref(null)

async function fetchOrder() {
  const id = orderId.value
  if (!id) {
    order.value = null
    return
  }
  try {
    order.value = await loadUserOrderDetail(id)
  } catch (e) {
    order.value = null
    if (isApiError(e)) ElMessage.error(e.message)
  }
}

watch(orderId, () => fetchOrder(), { immediate: true })

const form = reactive({
  rating: 5,
  content: '',
})

/**
 * @typedef {{ id: string, preview: string, path: string, uploading: boolean }} ReviewUploadItem
 */

/** @type {import('vue').Ref<ReviewUploadItem[]>} */
const uploadItems = ref([])
const submitting = ref(false)
let uploadSeq = 0

watch(
  () => order.value,
  (o) => {
    if (!o) return
    if (o.status !== 'completed') {
      router.replace({ name: 'order-detail', params: { id: o.id } })
      return
    }
    if (getOrderReview(o.id)) {
      router.replace({ name: 'order-detail', params: { id: o.id } })
    }
  },
  { immediate: true },
)

/**
 * @param {string} url
 * @returns {Promise<string>}
 */
function verifyImageAccessible(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.referrerPolicy = 'no-referrer'
    img.onload = () => resolve(url)
    img.onerror = () => reject(new Error('图片上传后无法访问，请重试'))
    img.src = url
  })
}

/**
 * @param {File} file
 */
async function uploadReviewImage(file) {
  if (uploadItems.value.length >= 3) {
    ElMessage.warning('最多上传3张图片')
    return
  }
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传 JPG 或 PNG 图片')
    return
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('单张图片不超过 2MB')
    return
  }

  const id = `review-${Date.now()}-${uploadSeq++}`
  const blobPreview = URL.createObjectURL(file)
  uploadItems.value.push({
    id,
    preview: blobPreview,
    path: '',
    uploading: true,
  })

  try {
    await ensureUserSession()
    const rawPath = await uploadFile(file)
    const displayUrl = resolveEvaluationImageUrl(rawPath)
    await verifyImageAccessible(displayUrl)
    const idx = uploadItems.value.findIndex((x) => x.id === id)
    if (idx >= 0) {
      URL.revokeObjectURL(blobPreview)
      uploadItems.value[idx] = {
        id,
        preview: displayUrl,
        path: rawPath,
        uploading: false,
      }
    }
  } catch (e) {
    uploadItems.value = uploadItems.value.filter((x) => x.id !== id)
    URL.revokeObjectURL(blobPreview)
    ElMessage.error(isApiError(e) ? e.message : e instanceof Error ? e.message : '图片上传失败')
  }
}

/** @param {Event} e */
function onFileInputChange(e) {
  const input = /** @type {HTMLInputElement} */ (e.target)
  const files = Array.from(input.files || [])
  input.value = ''
  const room = 3 - uploadItems.value.length
  files.slice(0, room).forEach((file) => {
    uploadReviewImage(file)
  })
}

/** @param {string} id */
function removeUploadItem(id) {
  const item = uploadItems.value.find((x) => x.id === id)
  if (item?.preview.startsWith('blob:')) {
    URL.revokeObjectURL(item.preview)
  }
  uploadItems.value = uploadItems.value.filter((x) => x.id !== id)
}

async function onSubmit() {
  if (!order.value || submitting.value) return
  if (!form.rating) {
    ElMessage.warning('请选择评分')
    return
  }
  if (uploadItems.value.some((x) => x.uploading)) {
    ElMessage.warning('图片正在上传，请稍候')
    return
  }

  const images = uploadItems.value.map((x) => x.path).filter(Boolean)
  submitting.value = true
  try {
    await ensureUserSession()
    await saveOrderReview({
      orderId: order.value.id,
      rating: form.rating,
      content: form.content.trim(),
      images,
    })
    router.push({
      name: 'order-detail',
      params: { id: order.value.id },
      query: { submitted: '1' },
    })
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '提交评价失败')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div v-if="order" class="order-review-page">
    <div class="order-review-page__inner">
      <el-card shadow="never" class="order-review-page__card">
        <OrderPageSections :order="order" />

        <h3 class="order-review-page__title">服务评价</h3>
        <el-form label-width="100px" class="order-review-page__form">
          <el-form-item label="评分" required>
            <el-rate v-model="form.rating" show-score :max="5" />
          </el-form-item>
          <el-form-item label="评价内容">
            <el-input
              v-model="form.content"
              type="textarea"
              :rows="5"
              maxlength="500"
              show-word-limit
              placeholder="请输入您的评价"
            />
          </el-form-item>
          <el-form-item label="评价图片">
            <div class="order-review-page__upload-wrap">
              <div class="order-review-page__upload-grid">
                <div
                  v-for="item in uploadItems"
                  :key="item.id"
                  class="order-review-page__upload-item"
                >
                  <img
                    :src="item.preview"
                    referrerpolicy="no-referrer"
                    alt="评价图片"
                    class="order-review-page__upload-img"
                  />
                  <div v-if="item.uploading" class="order-review-page__upload-mask">
                    上传中…
                  </div>
                  <button
                    type="button"
                    class="order-review-page__upload-remove"
                    aria-label="删除图片"
                    @click="removeUploadItem(item.id)"
                  >
                    ×
                  </button>
                </div>
                <label
                  v-if="uploadItems.length < 3"
                  class="order-review-page__upload-add"
                >
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    multiple
                    class="order-review-page__upload-input"
                    @change="onFileInputChange"
                  />
                  <el-icon :size="28"><Plus /></el-icon>
                </label>
              </div>
              <p class="order-review-page__upload-tip">
                点击添加图片，最多 3 张，单张不超过 2MB
              </p>
            </div>
          </el-form-item>
          <el-form-item label-width="0">
            <el-button
              type="primary"
              class="order-review-page__submit"
              :loading="submitting"
              @click="onSubmit"
            >
              提交评价
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>

  <div v-else class="order-review-page order-review-page--empty">
    <el-result icon="warning" title="订单不存在" sub-title="请返回我的订单列表重试。">
      <template #extra>
        <el-button type="primary" @click="router.push({ name: 'orders' })">返回我的订单</el-button>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.order-review-page {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 48px;
}

.order-review-page__inner {
  max-width: 960px;
  margin: 0 auto;
}

.order-review-page__card {
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.order-review-page__card :deep(.el-card__body) {
  padding: 24px 28px 32px;
}

.order-review-page__title {
  margin: 0 0 16px;
  font-size: 1rem;
  font-weight: 700;
  color: #303133;
}

.order-review-page__form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

.order-review-page__upload-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.order-review-page__upload-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.order-review-page__upload-item {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  background: #f5f7fa;
}

.order-review-page__upload-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.order-review-page__upload-mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  font-size: 12px;
}

.order-review-page__upload-remove {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}

.order-review-page__upload-add {
  width: 100px;
  height: 100px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  cursor: pointer;
  background: #fafafa;
}

.order-review-page__upload-add:hover {
  border-color: #409eff;
  color: #409eff;
}

.order-review-page__upload-input {
  display: none;
}

.order-review-page__upload-tip {
  margin: 0;
  font-size: 0.85rem;
  color: #909399;
}

.order-review-page__submit {
  min-width: 120px;
  height: 40px;
}

.order-review-page--empty {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
