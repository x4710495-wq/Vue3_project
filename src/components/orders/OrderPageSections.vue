<script setup>
import { statusLabel, statusTagType } from '@/data/ordersStore'
import { resolveEvaluationImageUrl } from '@/utils/evaluationMapper'

defineProps({
  order: { type: Object, required: true },
})

function serviceCoverUrl(order) {
  return resolveEvaluationImageUrl(order?.coverImage || '')
}

function formatMoney(n) {
  return `¥${Number(n).toFixed(2)}`
}

</script>

<template>
  <section class="order-section">
    <div class="order-meta">
      <div class="order-meta__row">
        <span class="order-meta__label">订单号</span>
        <span class="order-meta__value">{{ order.orderNo }}</span>
        <span class="order-meta__label">订单状态</span>
        <span class="order-meta__value">
          <el-tag :type="statusTagType(order.status)" effect="light" size="small">
            {{ statusLabel(order) }}
          </el-tag>
        </span>
      </div>
      <div class="order-meta__row">
        <span class="order-meta__label">下单时间</span>
        <span class="order-meta__value">{{ order.createdAt }}</span>
        <span class="order-meta__label">预约时间</span>
        <span class="order-meta__value">{{ order.appointmentTime }}</span>
      </div>
      <div class="order-meta__row">
        <span class="order-meta__label">服务数量</span>
        <span class="order-meta__value">{{ order.quantity }}</span>
        <span class="order-meta__label">总金额</span>
        <span class="order-meta__value order-meta__money">{{ formatMoney(order.totalAmount) }}</span>
      </div>
      <div class="order-meta__row order-meta__row--full">
        <span class="order-meta__label">联系人</span>
        <span class="order-meta__value">{{ order.contactName }}</span>
        <span class="order-meta__label">联系电话</span>
        <span class="order-meta__value">{{ order.contactPhone }}</span>
      </div>
      <div class="order-meta__row order-meta__row--full">
        <span class="order-meta__label">服务地址</span>
        <span class="order-meta__value order-meta__value--wide">{{ order.address }}</span>
        <span class="order-meta__label order-meta__label--empty" />
        <span class="order-meta__value order-meta__label--empty" />
      </div>
      <div class="order-meta__row order-meta__row--full">
        <span class="order-meta__label">备注</span>
        <span class="order-meta__value order-meta__value--span">{{ order.remark || '无' }}</span>
      </div>
    </div>

    <h3 class="order-section__title">服务信息</h3>
    <div class="order-service">
      <img
        v-if="serviceCoverUrl(order)"
        :src="serviceCoverUrl(order)"
        referrerpolicy="no-referrer"
        alt=""
        class="order-service__img"
      />
      <span v-else class="order-service__img order-service__img--placeholder">
        {{ (order.serviceName || '服').slice(0, 1) }}
      </span>
      <div class="order-service__body">
        <span class="order-service__name">{{ order.serviceName }}</span>
        <span class="order-service__price">{{ formatMoney(order.totalAmount) }}/次</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.order-section {
  margin-bottom: 24px;
}

.order-meta {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 24px;
}

.order-meta__row {
  display: grid;
  grid-template-columns: 100px 1fr 100px 1fr;
  border-bottom: 1px solid #ebeef5;
  min-height: 44px;
}

.order-meta__row:last-child {
  border-bottom: none;
}

.order-meta__label {
  padding: 12px 16px;
  background: #fafafa;
  color: #909399;
  font-size: 0.9rem;
  border-right: 1px solid #ebeef5;
  display: flex;
  align-items: center;
}

.order-meta__label--empty {
  background: #fff;
  border-right: none;
}

.order-meta__value {
  padding: 12px 16px;
  color: #303133;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  border-right: 1px solid #ebeef5;
}

.order-meta__value:last-child {
  border-right: none;
}

.order-meta__value--span {
  grid-column: span 3;
  border-right: none;
}

.order-meta__money {
  color: #f56c6c;
  font-weight: 700;
  font-size: 1rem;
}

.order-section__title {
  margin: 0 0 12px;
  font-size: 1rem;
  font-weight: 700;
  color: #303133;
}

.order-service {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.order-service__img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  flex-shrink: 0;
}

.order-service__img--placeholder {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #e8f4ff;
  color: #409eff;
  font-size: 1.25rem;
  font-weight: 600;
}

.order-service__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.order-service__name {
  font-size: 1rem;
  font-weight: 600;
  color: #409eff;
}

.order-service__price {
  color: #f56c6c;
  font-weight: 600;
}
</style>
