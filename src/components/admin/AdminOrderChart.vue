<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import * as echarts from 'echarts'
import { getAdminOrderChartSeries } from '@/data/adminDashboard'

const chartRef = ref(null)
const chartInstance = shallowRef(null)

function buildOption() {
  const { dates, quantities, amounts } = getAdminOrderChartSeries()
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    legend: {
      data: ['订单数量', '订单金额'],
      bottom: 0,
    },
    grid: {
      left: 48,
      right: 56,
      top: 24,
      bottom: 48,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
      axisLabel: {
        color: '#909399',
        formatter: (v) => (v.length >= 10 ? v.slice(5) : v),
      },
      axisLine: { lineStyle: { color: '#dcdfe6' } },
    },
    yAxis: [
      {
        type: 'value',
        name: '订单数量',
        min: 0,
        max: 1,
        interval: 1,
        axisLabel: { color: '#909399' },
        splitLine: { lineStyle: { type: 'dashed', color: '#ebeef5' } },
      },
      {
        type: 'value',
        name: '订单金额(元)',
        min: 0,
        max: 300,
        interval: 50,
        axisLabel: {
          color: '#909399',
          formatter: (v) => (v === 0 ? '0' : `¥${v}`),
        },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '订单数量',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        yAxisIndex: 0,
        data: quantities,
        lineStyle: { width: 2, color: '#409eff' },
        itemStyle: { color: '#409eff' },
      },
      {
        name: '订单金额',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        yAxisIndex: 1,
        data: amounts,
        lineStyle: { width: 2, color: '#67c23a' },
        itemStyle: { color: '#67c23a' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.35)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.02)' },
          ]),
        },
      },
    ],
  }
}

function resize() {
  chartInstance.value?.resize()
}

onMounted(() => {
  if (!chartRef.value) return
  chartInstance.value = echarts.init(chartRef.value)
  chartInstance.value.setOption(buildOption())
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  chartInstance.value?.dispose()
  chartInstance.value = null
})
</script>

<template>
  <div ref="chartRef" class="admin-order-chart" />
</template>

<style scoped>
.admin-order-chart {
  width: 100%;
  height: 360px;
}
</style>
