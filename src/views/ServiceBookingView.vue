<script setup>
import { computed, reactive, ref, watch, onActivated } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { getCachedServiceDetail, loadServiceDetail } from '@/data/servicesCatalog'
import { serviceCoverUrl } from '@/data/adminServicesStore'
import { formatDateTime, submitUserOrder } from '@/data/ordersStore'
import { getBalance } from '@/data/accountBalance'

const route = useRoute()
const router = useRouter()
const formRef = ref()

const accountBalance = ref(getBalance())

onActivated(() => {
  accountBalance.value = getBalance()
})

watch(
  () => route.fullPath,
  () => {
    accountBalance.value = getBalance()
  },
)

const service = ref(null)
const loading = ref(false)

async function fetchService(id) {
  if (!id) {
    service.value = null
    return
  }
  const cached = getCachedServiceDetail(id)
  if (cached) service.value = cached
  loading.value = true
  try {
    service.value = await loadServiceDetail(id)
  } catch (e) {
    if (!cached) service.value = null
    ElMessage.error(isApiError(e) ? e.message : '加载服务信息失败')
  } finally {
    loading.value = false
  }
}

watch(
  () => (typeof route.params.id === 'string' ? route.params.id : ''),
  (id) => fetchService(id),
  { immediate: true },
)

function serviceCover(s) {
  return serviceCoverUrl(s) || ''
}

const form = reactive({
  appointmentTime: null,
  quantity: 1,
  address: '',
  contactName: '',
  contactPhone: '',
  remark: '',
})

const phonePattern = /^1[3-9]\d{9}$/

const rules = {
  appointmentTime: [{ required: true, message: '请选择预约时间', trigger: 'change' }],
  quantity: [
    { required: true, message: '请填写服务数量', trigger: 'change' },
    { type: 'number', min: 1, message: '数量至少为 1', trigger: 'change' },
  ],
  address: [
    { required: true, message: '请输入服务地址', trigger: 'blur' },
    { max: 500, message: '地址不超过 500 字', trigger: 'blur' },
  ],
  contactName: [{ required: true, message: '请输入联系人姓名', trigger: 'blur' }],
  contactPhone: [
    { required: true, message: '请输入联系人电话', trigger: 'blur' },
    {
      pattern: phonePattern,
      message: '请输入正确的11位手机号',
      trigger: 'blur',
    },
  ],
  remark: [{ max: 500, message: '备注不超过 500 字', trigger: 'blur' }],
}

const unitPriceText = computed(() => {
  if (!service.value) return '—'
  return `¥${service.value.price.toFixed(2)} /次`
})

const totalPrice = computed(() => {
  if (!service.value) return 0
  return Number(service.value.price) * Number(form.quantity || 1)
})

const totalPriceText = computed(() => `¥${totalPrice.value.toFixed(2)}`)

watch(
  () => route.params.id,
  () => {
    form.appointmentTime = null
    form.quantity = 1
    form.address = ''
    form.contactName = ''
    form.contactPhone = ''
    form.remark = ''
    formRef.value?.clearValidate()
  },
)

watch(
  () => service.value?.title,
  (t) => {
    const base = '家政服务平台'
    document.title = t ? `${t} · 预约 · ${base}` : `预约服务 · ${base}`
  },
  { immediate: true },
)

function thumbUrl(seed) {
  return `https://picsum.photos/seed/${seed}/320/200`
}

const submitting = ref(false)

async function onSubmit() {
  if (!formRef.value || !service.value) return
  try {
    await formRef.value.validate()
    submitting.value = true
    await submitUserOrder({
      serviceId: service.value.id,
      quantity: form.quantity,
      appointmentTime: form.appointmentTime,
      contactName: form.contactName,
      contactPhone: form.contactPhone,
      serviceAddress: form.address,
      remark: form.remark || '',
    })
    ElMessage.success('预约提交成功')
    router.push({ name: 'orders' })
  } catch (e) {
    if (isApiError(e)) ElMessage.error(e.message)
    else if (e) {
      /* 校验未通过 */
    }
  } finally {
    submitting.value = false
  }
}

function onCancel() {
  const id = typeof route.params.id === 'string' ? route.params.id : ''
  if (id) {
    router.push({ name: 'service-detail', params: { id } })
  } else {
    router.push({ name: 'services' })
  }
}
</script>

<template>
  <div v-if="service" class="booking">
    <div class="booking__inner">
      <h1 class="booking__page-title">预约信息</h1>

      <el-card class="booking__summary" shadow="never">
        <div class="booking__summary-body">
          <el-image
            :src="serviceCover(service) || thumbUrl(service.seed)"
            fit="cover"
            class="booking__thumb"
          />
          <div class="booking__summary-text">
            <p class="booking__service-name">{{ service.title }}</p>
            <p class="booking__unit-price">{{ unitPriceText }}</p>
          </div>
        </div>
      </el-card>

      <el-card class="booking__form-card" shadow="never">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="120px"
          label-position="right"
          class="booking__form"
        >
          <el-form-item label="预约时间" prop="appointmentTime" required>
            <el-date-picker
              v-model="form.appointmentTime"
              type="datetime"
              placeholder="选择日期时间"
              style="width: 100%"
              :teleported="true"
            />
          </el-form-item>
          <el-form-item label="服务数量" prop="quantity" required>
            <el-input-number v-model="form.quantity" :min="1" :max="99" />
          </el-form-item>
          <el-form-item label="服务地址" prop="address" required>
            <el-input
              v-model="form.address"
              type="textarea"
              :rows="4"
              maxlength="500"
              show-word-limit
              placeholder="请输入详细的服务地址"
            />
          </el-form-item>
          <el-form-item label="联系人姓名" prop="contactName" required>
            <el-input v-model="form.contactName" placeholder="请输入联系人姓名" clearable maxlength="40" />
          </el-form-item>
          <el-form-item label="联系人电话" prop="contactPhone" required>
            <el-input v-model="form.contactPhone" placeholder="请输入联系人电话" clearable maxlength="11" />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              type="textarea"
              :rows="3"
              maxlength="500"
              show-word-limit
              placeholder="请输入其他要求或备注信息"
            />
          </el-form-item>
        </el-form>
      </el-card>

      <div class="booking__footer">
        <div class="booking__price-box">
          <div class="booking__price-row">
            <span>单价</span>
            <span>{{ unitPriceText }}</span>
          </div>
          <div class="booking__price-row">
            <span>数量</span>
            <span>{{ form.quantity }}</span>
          </div>
          <div class="booking__price-row booking__price-row--total">
            <span>总计</span>
            <span class="booking__total">{{ totalPriceText }}</span>
          </div>
          <p class="booking__balance">账户余额: ¥{{ accountBalance.toFixed(2) }}</p>
        </div>
        <div class="booking__actions">
          <el-button type="primary" size="large" :loading="submitting" @click="onSubmit">
            确认预约
          </el-button>
          <el-button size="large" @click="onCancel">取消</el-button>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="booking booking--empty">
    <el-result icon="warning" title="未找到该服务" sub-title="请从服务详情重新进入预约。">
      <template #extra>
        <el-button type="primary" @click="router.push({ name: 'services' })">返回服务列表</el-button>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.booking {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 48px;
}

.booking__inner {
  max-width: 720px;
  margin: 0 auto;
}

.booking__page-title {
  margin: 0 0 20px;
  font-size: 1.35rem;
  font-weight: 700;
  color: #303133;
}

.booking__summary {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.booking__summary :deep(.el-card__body) {
  padding: 16px 20px;
}

.booking__summary-body {
  display: flex;
  align-items: center;
  gap: 16px;
}

.booking__thumb {
  width: 120px;
  height: 80px;
  border-radius: 8px;
  flex-shrink: 0;
}

.booking__service-name {
  margin: 0 0 8px;
  font-size: 1.1rem;
  font-weight: 700;
  color: #303133;
}

.booking__unit-price {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: #f56c6c;
}

.booking__form-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.booking__form-card :deep(.el-card__body) {
  padding: 24px 20px 8px;
}

.booking__form :deep(.el-form-item__label) {
  font-weight: 500;
}

.booking__footer {
  background: #eef1f6;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e4e7ed;
}

.booking__price-box {
  margin-bottom: 20px;
}

.booking__price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.95rem;
  color: #606266;
  margin-bottom: 10px;
}

.booking__price-row--total {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #dcdfe6;
  margin-bottom: 12px;
}

.booking__total {
  font-size: 1.25rem;
  font-weight: 700;
  color: #f56c6c;
}

.booking__balance {
  margin: 0;
  font-size: 0.9rem;
  color: #909399;
}

.booking__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.booking__actions .el-button {
  min-width: 120px;
}

.booking--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
}
</style>
