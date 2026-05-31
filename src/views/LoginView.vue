<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthPageShell from '@/components/auth/AuthPageShell.vue'
import { ElMessage } from 'element-plus'
import { isApiError } from '@/api/http'
import { apiLogin } from '@/services/authUser'

const router = useRouter()
const route = useRoute()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

function goRegister() {
  router.push({ name: 'register' })
}

async function onSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    loading.value = true
    await apiLogin({
      username: form.username.trim(),
      password: form.password,
    })
    ElMessage.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    const target = redirect && redirect.startsWith('/') ? redirect : { name: 'home' }
    try {
      await router.replace(target)
    } catch {
      await router.replace({ name: 'home' })
    }
  } catch (e) {
    if (isApiError(e)) {
      ElMessage.error(e.message)
    } else if (e instanceof Error && e.message) {
      ElMessage.error(e.message)
    } else if (e) {
      ElMessage.error('登录失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthPageShell>
    <el-card class="auth-card" shadow="hover">
      <template #header>
        <div class="auth-card__head">
          <h1 class="auth-card__title">家政服务平台</h1>
          <p class="auth-card__sub">请登录您的账户</p>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="88px"
        label-position="right"
        class="auth-card__form"
        @submit.prevent="onSubmit"
      >
        <el-form-item label="用户名" prop="username" required>
          <el-input v-model="form.username" placeholder="请输入用户名" clearable round />
        </el-form-item>
        <el-form-item label="密码" prop="password" required>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            clearable
            round
          />
        </el-form-item>
        <el-form-item class="auth-card__actions" label-width="0">
          <el-button
            type="primary"
            class="auth-card__btn"
            round
            native-type="submit"
            :loading="loading"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="auth-card__footer">
        <span class="auth-card__footer-text">还没有账户？</span>
        <el-link type="primary" :underline="false" @click="goRegister">立即注册</el-link>
      </div>
    </el-card>
  </AuthPageShell>
</template>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 420px;
  border-radius: 16px;
  border: none;
  --el-card-border-color: transparent;
}

.auth-card :deep(.el-card__header) {
  border-bottom: none;
  padding-bottom: 0;
}

.auth-card :deep(.el-card__body) {
  padding-top: 12px;
}

.auth-card__head {
  text-align: center;
}

.auth-card__title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #303133;
  letter-spacing: 0.02em;
}

.auth-card__sub {
  margin: 8px 0 0;
  font-size: 0.9rem;
  color: #909399;
}

.auth-card__form {
  margin-top: 8px;
}

.auth-card__form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

.auth-card__actions {
  margin-bottom: 8px;
}

.auth-card__btn {
  width: 100%;
  height: 42px;
  font-size: 1rem;
  font-weight: 600;
}

.auth-card__footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding-top: 4px;
  font-size: 0.9rem;
}

.auth-card__footer-text {
  color: #909399;
}
</style>
