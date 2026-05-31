<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

function goBack() {
  router.back()
}
</script>

<template>
  <div class="placeholder">
    <el-result icon="info" title="页面开发中" sub-title="该页面将在后续版本中提供，敬请期待。">
      <template #extra>
        <el-button type="primary" @click="goBack">返回上一页</el-button>
        <el-button @click="router.push({ name: 'home' })">回到首页</el-button>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.placeholder {
  max-width: 560px;
  margin: 0 auto;
  padding: 48px 20px 80px;
}
</style>
