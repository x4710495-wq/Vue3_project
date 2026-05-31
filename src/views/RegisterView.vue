<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AuthPageShell from '@/components/auth/AuthPageShell.vue'
import { ApiError } from '@/api/http'
import { apiRegister } from '@/services/authUser'
import { saveProfile } from '@/data/profileStore'

const router = useRouter()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: '',
  phone: '',
  password: '',
  confirmPassword: '',
})

function validateConfirm(_rule, value, callback) {
  if (!value) {
    callback(new Error('请再次输入密码'))
    return
  }
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
    return
  }
  callback()
}

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的11位手机号',
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' },
  ],
  confirmPassword: [{ validator: validateConfirm, trigger: 'blur' }],
}

function goLogin() {
  router.push({ name: 'login' })
}

async function onSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    loading.value = true
    await apiRegister({
      username: form.username.trim(),
      password: form.password,
    })
    saveProfile({
      nickname: form.username.trim(),
      phone: form.phone.trim(),
      email: '',
    })
    ElMessage.success('注册成功，请登录')
    router.push({ name: 'login' })
  } catch (e) {
    if (e instanceof ApiError) {
      ElMessage.error(e.message)
    } else if (e) {
      ElMessage.error('注册失败，请稍后重试')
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
          <h1 class="auth-card__title">用户注册</h1>
          <p class="auth-card__sub">请填写信息完成注册</p>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="96px"
        label-position="right"
        class="auth-card__form"
        @submit.prevent="onSubmit"
      >
        <el-form-item label="用户名" prop="username" required>
          <el-input v-model="form.username" placeholder="请输入用户名" clearable round />
        </el-form-item>
        <el-form-item label="手机号" prop="phone" required>
          <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" clearable round />
        </el-form-item>
        <el-form-item label="密码" prop="password" required>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="至少6位密码"
            show-password
            clearable
            round
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword" required>
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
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
            注册
          </el-button>
        </el-form-item>
      </el-form>

      <div class="auth-card__footer">
        <span class="auth-card__footer-text">已有账户？</span>
        <el-link type="primary" :underline="false" @click="goLogin">立即登录</el-link>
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
