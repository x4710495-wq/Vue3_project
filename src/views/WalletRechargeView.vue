<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Document, Check } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { getBalance } from '@/data/accountBalance'
import {
  confirmUserRechargePaid,
  loadUserRechargesPage,
  rechargeStatusLabel,
  rechargeStatusTagType,
  submitUserRecharge,
} from '@/data/rechargesStore'
import { ensureUserSession, refreshCurrentUser } from '@/services/authUser'

const router = useRouter()

const presets = [50, 100, 200, 500, 1000, 2000]

const balance = ref(getBalance())
const amount = ref(100)
const selectedPreset = ref(100)

const payMethodVisible = ref(false)
const resultVisible = ref(false)
const paySubmitting = ref(false)
const confirmPaidLoading = ref(false)
const pendingAmount = ref(0)
const pendingRechargeNo = ref('')
const paymentMethod = ref('wechat')

const recordsVisible = ref(false)
const recordsLoading = ref(false)
const records = ref([])

watch(amount, (v) => {
  const n = Number(v)
  selectedPreset.value = presets.includes(n) ? n : null
})

async function refreshBalance() {
  await ensureUserSession()
  await refreshCurrentUser()
  balance.value = getBalance()
}

function selectPreset(v) {
  selectedPreset.value = v
  amount.value = v
}

const balanceText = computed(() => `¥${balance.value.toFixed(2)}`)

function onCancel() {
  router.back()
}

function openRechargeConfirm() {
  const v = Number(amount.value)
  if (!Number.isFinite(v) || v <= 0) {
    ElMessage.warning('请输入有效的充值金额')
    return
  }
  pendingAmount.value = Math.round(v * 100) / 100
  paymentMethod.value = 'wechat'
  payMethodVisible.value = true
}

function closePayDialog() {
  payMethodVisible.value = false
}

async function confirmPayChannel() {
  paySubmitting.value = true
  try {
    await ensureUserSession()
    const result = await submitUserRecharge({
      amount: pendingAmount.value,
      paymentMethod: paymentMethod.value,
    })
    pendingRechargeNo.value = result.rechargeNo || ''
    payMethodVisible.value = false
    resultVisible.value = true
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '创建充值订单失败')
  } finally {
    paySubmitting.value = false
  }
}

async function onPaySuccess() {
  if (!pendingRechargeNo.value) {
    ElMessage.warning('订单号缺失，请重新发起充值')
    return
  }
  confirmPaidLoading.value = true
  try {
    await ensureUserSession()
    await confirmUserRechargePaid(pendingRechargeNo.value, paymentMethod.value)
    resultVisible.value = false
    await refreshBalance()
    if (recordsVisible.value) await loadRecords()
    ElMessage.success(`充值成功，当前余额 ¥${balance.value.toFixed(2)}`)
  } catch (e) {
    ElMessage.error(isApiError(e) ? e.message : '确认支付失败，请稍后重试')
  } finally {
    confirmPaidLoading.value = false
  }
}

function onPayFail() {
  resultVisible.value = false
  ElMessage.warning('订单已创建，未完成支付可稍后在充值记录中查看')
  if (recordsVisible.value) loadRecords()
}

async function loadRecords() {
  recordsLoading.value = true
  try {
    await ensureUserSession()
    const data = await loadUserRechargesPage({ page: 1, pageSize: 50 })
    records.value = data.rows
  } catch (e) {
    records.value = []
    ElMessage.error(isApiError(e) ? e.message : '加载充值记录失败')
  } finally {
    recordsLoading.value = false
  }
}

watch(recordsVisible, (v) => {
  if (v) loadRecords()
})

function formatRecordTime(t) {
  return t || '—'
}

function methodLabel(m) {
  return m === 'alipay' ? '支付宝' : '微信支付'
}

refreshBalance()
</script>

<template>
  <div class="wallet-page">
    <div class="wallet-page__inner">
      <el-card class="wallet-card" shadow="never">
        <div class="wallet-card__head">
          <h1 class="wallet-card__title">账户充值</h1>
          <div class="wallet-card__head-right">
            <span class="wallet-card__balance-label">当前余额：</span>
            <span class="wallet-card__balance-num">{{ balanceText }}</span>
            <el-button :icon="Document" @click="recordsVisible = true">充值记录</el-button>
          </div>
        </div>

        <div class="wallet-card__body">
          <div class="wallet-field">
            <span class="wallet-field__label"><em class="req">*</em> 充值金额</span>
            <div class="wallet-presets">
              <el-button
                v-for="p in presets"
                :key="p"
                :type="selectedPreset === p && amount === p ? 'primary' : 'default'"
                class="wallet-presets__btn"
                @click="selectPreset(p)"
              >
                ¥{{ p }}
              </el-button>
            </div>
            <el-input-number
              v-model="amount"
              :min="1"
              :max="999999"
              :precision="2"
              :step="10"
              class="wallet-input-num"
            />
          </div>

          <div class="wallet-actions">
            <el-button type="primary" size="large" @click="openRechargeConfirm">确认充值</el-button>
            <el-button size="large" @click="onCancel">取消</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog
      v-model="payMethodVisible"
      title="选择支付方式"
      width="480px"
      destroy-on-close
      @closed="paymentMethod = 'wechat'"
    >
      <p class="pay-amount-hint">
        充值金额：<strong>¥{{ pendingAmount.toFixed(2) }}</strong>
      </p>
      <div class="pay-list">
        <div
          class="pay-item"
          :class="{ 'pay-item--active': paymentMethod === 'alipay' }"
          role="button"
          tabindex="0"
          @click="paymentMethod = 'alipay'"
          @keydown.enter.prevent="paymentMethod = 'alipay'"
        >
          <div class="pay-item__logo pay-item__logo--ali" aria-hidden="true">支</div>
          <div class="pay-item__text">
            <div class="pay-item__name">支付宝</div>
            <div class="pay-item__desc">安全便捷的支付方式</div>
          </div>
          <el-icon v-if="paymentMethod === 'alipay'" class="pay-item__check" color="#409eff">
            <Check />
          </el-icon>
        </div>
        <div
          class="pay-item"
          :class="{ 'pay-item--active': paymentMethod === 'wechat' }"
          role="button"
          tabindex="0"
          @click="paymentMethod = 'wechat'"
          @keydown.enter.prevent="paymentMethod = 'wechat'"
        >
          <div class="pay-item__logo pay-item__logo--wx" aria-hidden="true">微</div>
          <div class="pay-item__text">
            <div class="pay-item__name">微信支付</div>
            <div class="pay-item__desc">快速便捷的支付方式</div>
          </div>
          <el-icon v-if="paymentMethod === 'wechat'" class="pay-item__check" color="#409eff">
            <Check />
          </el-icon>
        </div>
      </div>
      <template #footer>
        <el-button @click="closePayDialog">取消</el-button>
        <el-button type="primary" :loading="paySubmitting" @click="confirmPayChannel">
          确认支付
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="resultVisible" title="支付结果" width="420px" destroy-on-close>
      <p v-if="pendingRechargeNo" class="result-order">订单号：{{ pendingRechargeNo }}</p>
      <p class="result-hint">请完成支付后点击下方按钮，系统将确认到账并更新余额。</p>
      <div class="result-btns">
        <el-button
          type="success"
          size="large"
          class="result-btns__ok"
          :loading="confirmPaidLoading"
          @click="onPaySuccess"
        >
          我已完成支付
        </el-button>
        <el-button type="danger" size="large" plain @click="onPayFail">暂不支付</el-button>
      </div>
    </el-dialog>

    <el-dialog v-model="recordsVisible" title="充值记录" width="720px" destroy-on-close>
      <el-table v-loading="recordsLoading" :data="records" stripe max-height="400">
        <el-table-column prop="rechargeNo" label="订单号" min-width="180" show-overflow-tooltip />
        <el-table-column label="时间" min-width="160">
          <template #default="{ row }">{{ formatRecordTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="金额" width="100" align="right">
          <template #default="{ row }">¥{{ Number(row.amount).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="方式" width="100">
          <template #default="{ row }">{{ methodLabel(row.method) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="rechargeStatusTagType(row.status)" size="small">
              {{ rechargeStatusLabel(row) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!recordsLoading && !records.length" description="暂无充值记录" />
    </el-dialog>
  </div>
</template>

<style scoped>
.wallet-page {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 40px;
}

.wallet-page__inner {
  max-width: 720px;
  margin: 0 auto;
}

.wallet-card {
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.wallet-card :deep(.el-card__body) {
  padding: 0;
}

.wallet-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid #ebeef5;
}

.wallet-card__title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 700;
  color: #303133;
}

.wallet-card__head-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.wallet-card__balance-label {
  font-size: 0.95rem;
  color: #606266;
}

.wallet-card__balance-num {
  font-size: 1.05rem;
  font-weight: 700;
  color: #f56c6c;
  margin-right: 8px;
}

.wallet-card__body {
  padding: 24px;
}

.wallet-field__label {
  display: block;
  margin-bottom: 12px;
  font-weight: 500;
  color: #303133;
}

.req {
  color: #f56c6c;
  font-style: normal;
  margin-right: 4px;
}

.wallet-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.wallet-presets__btn {
  min-width: 88px;
}

.wallet-input-num {
  width: 100%;
  max-width: 320px;
}

.wallet-actions {
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.pay-amount-hint {
  margin: 0 0 16px;
  color: #606266;
}

.pay-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pay-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s;
}

.pay-item:hover {
  border-color: #c6e2ff;
  background: #fafcff;
}

.pay-item--active {
  border-color: #409eff;
  background: #ecf5ff;
}

.pay-item__logo {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.1rem;
  color: #fff;
  flex-shrink: 0;
}

.pay-item__logo--ali {
  background: linear-gradient(135deg, #1677ff, #409eff);
}

.pay-item__logo--wx {
  background: linear-gradient(135deg, #07c160, #3ddc84);
}

.pay-item__text {
  flex: 1;
  min-width: 0;
}

.pay-item__name {
  font-weight: 600;
  color: #303133;
}

.pay-item__desc {
  font-size: 0.85rem;
  color: #909399;
  margin-top: 4px;
}

.pay-item__check {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.result-order {
  margin: 0 0 8px;
  font-size: 0.9rem;
  color: #909399;
  word-break: break-all;
}

.result-hint {
  margin: 0 0 20px;
  color: #606266;
}

.result-btns {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-btns__ok {
  width: 100%;
}
</style>
