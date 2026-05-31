<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AuthPageShell from '@/components/auth/AuthPageShell.vue'
import { setAdminUser } from '@/composables/useAdminAuth'
import { isApiError } from '@/api/http'
import { apiAdminLogin } from '@/services/authAdmin'
import { apiServerLogin } from '@/services/authServer'
import { ADMIN_ROLE_OPTIONS, validateAdminLogin } from '@/data/adminStore'
import { isSuperAdmin } from '@/data/adminManagersStore'

const router = useRouter()
const route = useRoute()
const formRef = ref()

const form = reactive({
  username: 'admin',
  password: '123456',
  role: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请选择用户类型', trigger: 'change' }],
}

async function onSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''

    if (form.role === 'staff') {
      try {
        await apiServerLogin({
          username: form.username.trim(),
          password: form.password,
        })
        ElMessage.success('登录成功')
        const target =
          redirect && redirect.startsWith('/staff') ? redirect : { name: 'staff-home' }
        await router.replace(target)
        return
      } catch (e) {
        if (isApiError(e)) {
          ElMessage.error(e.message)
          return
        }
        const account = validateAdminLogin(form.username, form.password, 'staff')
        if (!account) {
          ElMessage.error('用户名、密码或用户类型不正确')
          return
        }
        setAdminUser({
          username: account.username,
          role: 'staff',
          displayName: account.displayName,
          providerId: account.providerId,
        })
        const target =
          redirect && redirect.startsWith('/staff') ? redirect : { name: 'staff-home' }
        await router.replace(target)
        return
      }
    }

    if (form.role === 'admin') {
      try {
        await apiAdminLogin({
          username: form.username.trim(),
          password: form.password,
        })
        ElMessage.success('登录成功')
        await router.replace(
          redirect && redirect.startsWith('/admin') ? redirect : { name: 'admin-dashboard' },
        )
        return
      } catch (e) {
        if (isApiError(e)) {
          ElMessage.error(e.message)
          return
        }
      }
    }

    const account = validateAdminLogin(form.username, form.password, form.role)
    if (!account) {
      ElMessage.error('用户名、密码或用户类型不正确')
      return
    }
    setAdminUser({
      username: account.username,
      role: account.role,
      displayName: account.displayName,
      isSuperAdmin: account.role === 'admin' ? isSuperAdmin(account.username) : false,
      providerId: account.providerId,
    })
    await router.replace(
      redirect && redirect.startsWith('/admin') ? redirect : { name: 'admin-dashboard' },
    )
  } catch {
    /* 校验未通过 */
  }
}
</script>

<template>
  <AuthPageShell>
    <el-card class="auth-card" shadow="hover">
      <template #header>
        <div class="auth-card__head">
          <h1 class="auth-card__title">家政服务平台后台</h1>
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
          <el-input v-model="form.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="密码" prop="password" required>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            clearable
          />
        </el-form-item>
        <el-form-item label="用户类型" prop="role" required>
          <el-select v-model="form.role" placeholder="请选择用户类型" style="width: 100%">
            <el-option
              v-for="opt in ADMIN_ROLE_OPTIONS"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item class="auth-card__actions" label-width="0">
          <el-button type="primary" class="auth-card__btn" native-type="submit">登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </AuthPageShell>
</template>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 440px;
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
  font-size: 1.45rem;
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
  margin-bottom: 4px;
}

.auth-card__btn {
  width: 100%;
  height: 42px;
  font-size: 1rem;
  font-weight: 600;
}
</style>
