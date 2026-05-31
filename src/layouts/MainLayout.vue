<script setup>
import AppHeader from '@/components/layout/AppHeader.vue'
import HomeNoticeBar from '@/components/layout/HomeNoticeBar.vue'
</script>

<template>
  <div class="main-layout">
    <HomeNoticeBar />
    <AppHeader />
    <main class="main-layout__main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.main-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.main-layout__main {
  flex: 1;
  width: 100%;
}
</style>
