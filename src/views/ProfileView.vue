<script setup>
import { computed, reactive, ref } from 'vue'
import { User, Edit, Check, Close, Upload, Key } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getAuthUser } from '@/composables/useAuth'
import { getProfile, saveProfile, profileVersion } from '@/data/profileStore'
import { ApiError } from '@/api/http'
import {
  apiLogin,
  apiUpdateProfile,
  apiUploadAvatar,
  refreshCurrentUser,
} from '@/services/authUser'
import { resolveMediaUrl } from '@/utils/media'

const auth = computed(() => {
  profileVersion.value
  return getAuthUser()
})

const isApiUser = computed(() => !!auth.value?.userId)

const isEditing = ref(false)
const saving = ref(false)
const uploadingAvatar = ref(false)
let profileBackup = ''

const profileForm = reactive({
  nickname: '',
  email: '',
  phone: '',
  avatar: '',
})

const fileRef = ref()

const pwdForm = reactive({
  current: '',
  next: '',
  confirm: '',
})

const pwdFormRef = ref()
const pwdLoading = ref(false)

const phonePattern = /^1[3-9]\d{9}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const avatarDisplay = computed(() => resolveMediaUrl(profileForm.avatar))

function loadProfileForm() {
  const p = getProfile()
  profileForm.nickname = p.nickname
  profileForm.email = p.email
  profileForm.phone = p.phone
  profileForm.avatar = auth.value?.avatar || p.avatar || ''
}

loadProfileForm()

function startEdit() {
  profileBackup = JSON.stringify({
    nickname: profileForm.nickname,
    email: profileForm.email,
    phone: profileForm.phone,
    avatar: profileForm.avatar,
  })
  isEditing.value = true
}

function cancelEdit() {
  const b = JSON.parse(profileBackup)
  Object.assign(profileForm, b)
  isEditing.value = false
}

async function saveEdit() {
  if (!profileForm.nickname.trim()) {
    ElMessage.warning('请输入昵称')
    return
  }
  if (profileForm.email.trim() && !emailPattern.test(profileForm.email.trim())) {
    ElMessage.warning('邮箱格式不正确')
    return
  }
  if (!phonePattern.test(profileForm.phone.trim())) {
    ElMessage.warning('请输入正确的11位手机号')
    return
  }

  saving.value = true
  try {
    if (isApiUser.value) {
      await apiUpdateProfile({
        email: profileForm.email.trim(),
        avatar: profileForm.avatar,
      })
    }
    saveProfile({
      nickname: profileForm.nickname.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim(),
      avatar: profileForm.avatar,
    })
    loadProfileForm()
    isEditing.value = false
    ElMessage.success('个人信息已保存')
  } catch (e) {
    if (e instanceof ApiError) ElMessage.error(e.message)
    else ElMessage.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

function onPickAvatar() {
  if (!isEditing.value) return
  fileRef.value?.click()
}

async function onAvatarFile(e) {
  const file = e.target?.files?.[0]
  e.target.value = ''
  if (!file) return
  if (!/^image\/(jpeg|png|jpg|webp)$/i.test(file.type)) {
    ElMessage.warning('仅支持 JPG、PNG 格式')
    return
  }
  if (file.size > 3 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过 3MB')
    return
  }

  if (isApiUser.value) {
    uploadingAvatar.value = true
    try {
      const url = await apiUploadAvatar(file)
      profileForm.avatar = url
      ElMessage.success('头像上传成功')
    } catch (err) {
      ElMessage.error(err instanceof Error ? err.message : '头像上传失败')
    } finally {
      uploadingAvatar.value = false
    }
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    profileForm.avatar = typeof reader.result === 'string' ? reader.result : ''
  }
  reader.readAsDataURL(file)
}

const pwdRules = {
  current: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
  next: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '新密码至少6位', trigger: 'blur' },
  ],
  confirm: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_r, v, cb) => {
        if (v !== pwdForm.next) cb(new Error('两次输入的密码不一致'))
        else cb()
      },
      trigger: 'blur',
    },
  ],
}

async function submitPassword() {
  if (!pwdFormRef.value) return
  try {
    await pwdFormRef.value.validate()
    pwdLoading.value = true
    if (isApiUser.value && auth.value) {
      try {
        await apiLogin({
          username: auth.value.username,
          password: pwdForm.current,
        })
      } catch {
        ElMessage.error('当前密码不正确')
        return
      }
      await apiUpdateProfile({ password: pwdForm.next })
      await refreshCurrentUser()
    } else {
      ElMessage.warning('请使用已注册账号登录后再修改密码')
      return
    }
    pwdForm.current = ''
    pwdForm.next = ''
    pwdForm.confirm = ''
    pwdFormRef.value.resetFields()
    ElMessage.success('密码已修改，请牢记新密码')
  } catch (e) {
    if (e instanceof ApiError) ElMessage.error(e.message)
    else if (e) ElMessage.error('修改密码失败')
  } finally {
    pwdLoading.value = false
  }
}

function resetPasswordForm() {
  pwdForm.current = ''
  pwdForm.next = ''
  pwdForm.confirm = ''
  pwdFormRef.value?.resetFields()
}
</script>

<template>
  <div class="profile-page">
    <div class="profile-page__inner">
      <el-row :gutter="24">
        <el-col :xs="24" :md="12">
          <el-card class="profile-card" shadow="never">
            <template #header>
              <div class="profile-card__head">
                <span class="profile-card__title">
                  <el-icon><User /></el-icon>
                  个人信息
                </span>
                <div v-if="!isEditing" class="profile-card__actions">
                  <el-button type="primary" :icon="Edit" @click="startEdit">编辑</el-button>
                </div>
                <div v-else class="profile-card__actions">
                  <el-button type="primary" :icon="Check" :loading="saving" @click="saveEdit">
                    保存
                  </el-button>
                  <el-button :icon="Close" @click="cancelEdit">取消</el-button>
                </div>
              </div>
            </template>

            <el-form label-width="100px" label-position="right" class="profile-form">
              <el-form-item label="用户名">
                <el-input :model-value="auth?.username || ''" disabled />
              </el-form-item>
              <el-form-item label="昵称">
                <el-input v-model="profileForm.nickname" :disabled="!isEditing" placeholder="请输入昵称" />
              </el-form-item>
              <el-form-item label="邮箱">
                <el-input
                  v-model="profileForm.email"
                  :disabled="!isEditing"
                  placeholder="请输入邮箱"
                  clearable
                />
              </el-form-item>
              <el-form-item label="手机号">
                <el-input v-model="profileForm.phone" :disabled="!isEditing" maxlength="11" clearable />
                <p v-if="isApiUser" class="field-hint">手机号仅保存在本机，用于联系展示</p>
              </el-form-item>
              <el-form-item label="头像">
                <div class="avatar-row">
                  <el-avatar :size="72" :src="avatarDisplay || undefined" class="avatar-preview">
                    {{ profileForm.nickname.slice(0, 2) }}
                  </el-avatar>
                  <div class="avatar-side">
                    <input
                      ref="fileRef"
                      type="file"
                      accept="image/jpeg,image/png,image/jpg,image/webp"
                      class="sr-only"
                      @change="onAvatarFile"
                    />
                    <el-button
                      :disabled="!isEditing"
                      :loading="uploadingAvatar"
                      :icon="Upload"
                      @click="onPickAvatar"
                    >
                      更换头像
                    </el-button>
                    <p class="avatar-hint">支持 JPG、PNG，不超过 3MB</p>
                  </div>
                </div>
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="12">
          <el-card class="profile-card" shadow="never">
            <template #header>
              <span class="profile-card__title">
                <el-icon><Key /></el-icon>
                修改密码
              </span>
            </template>

            <el-form
              ref="pwdFormRef"
              :model="pwdForm"
              :rules="pwdRules"
              label-width="100px"
              label-position="right"
              class="profile-form"
            >
              <el-form-item label="当前密码" prop="current" required>
                <el-input v-model="pwdForm.current" type="password" show-password placeholder="请输入当前密码" />
              </el-form-item>
              <el-form-item label="新密码" prop="next" required>
                <el-input v-model="pwdForm.next" type="password" show-password placeholder="请输入新密码" />
              </el-form-item>
              <el-form-item label="确认密码" prop="confirm" required>
                <el-input v-model="pwdForm.confirm" type="password" show-password placeholder="请再次输入新密码" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="pwdLoading" @click="submitPassword">修改密码</el-button>
                <el-button @click="resetPasswordForm">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  min-height: calc(100vh - 60px);
  background: #f5f7fa;
  padding: 24px 20px 40px;
}

.profile-page__inner {
  max-width: 1100px;
  margin: 0 auto;
}

.profile-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.profile-card :deep(.el-card__header) {
  padding: 14px 18px;
}

.profile-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.profile-card__title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 1.05rem;
  color: #303133;
}

.profile-card__actions {
  display: flex;
  gap: 8px;
}

.profile-form :deep(.el-form-item__label) {
  font-weight: 500;
}

.field-hint {
  margin: 6px 0 0;
  font-size: 0.8rem;
  color: #909399;
}

.avatar-row {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.avatar-preview {
  flex-shrink: 0;
  background: linear-gradient(135deg, #67c23a, #409eff);
  color: #fff;
}

.avatar-side {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.avatar-hint {
  margin: 0;
  font-size: 0.82rem;
  color: #909399;
  line-height: 1.4;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
