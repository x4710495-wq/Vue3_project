<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getAdminUser } from '@/composables/useAdminAuth'
import { getStaffProvider } from '@/composables/useStaffProvider'
import { isApiError } from '@/api/http'
import {
  apiSubmitServerCert,
  apiUploadServerFile,
  refreshCurrentServer,
  serverSessionVersion,
} from '@/services/authServer'
import {
  providerCertListLabel,
  providerCertTagType,
} from '@/data/serviceProvidersStore'

const router = useRouter()
const session = computed(() => getAdminUser())
const formRef = ref()
const submitting = ref(false)
const uploadLoading = ref('')

const provider = computed(() => {
  serverSessionVersion.value
  return getStaffProvider()
})

const form = reactive({
  realName: '',
  phone: '',
  contactAddress: '',
  idCardFront: '',
  idCardFrontPreview: '',
  qualificationCert: '',
  qualificationCertPreview: '',
})

const certStatus = computed(() => provider.value?.certStatus ?? 'pending')

const hasSubmittedApplication = computed(() => {
  const p = provider.value
  if (!p) return false
  if (p.certStatus === 'pending' && p.idCardFront) return true
  if (p.certStatus === 'approved' || p.certStatus === 'rejected') return true
  return false
})

const isReadOnly = computed(() => {
  if (certStatus.value === 'approved') return true
  if (certStatus.value === 'pending' && hasSubmittedApplication.value) return true
  return false
})

const canSubmit = computed(() => !!provider.value && !isReadOnly.value)

const statusAlert = computed(() => {
  const s = certStatus.value
  if (s === 'approved') {
    return {
      type: 'success',
      title: '认证已通过',
      desc: '您的实名认证已通过审核，可以正常接收订单了。',
    }
  }
  if (s === 'pending' && hasSubmittedApplication.value) {
    return {
      type: 'warning',
      title: '认证审核中',
      desc: '您的认证材料已提交，平台正在审核中，请耐心等待。',
    }
  }
  if (s === 'rejected') {
    const remark = provider.value?.certRemark || '认证未通过，请核对材料后重新提交。'
    return {
      type: 'error',
      title: '认证未通过',
      desc: remark,
    }
  }
  return {
    type: 'info',
    title: '提交实名认证',
    desc: '请如实填写信息并上传身份证正面（资格证书选填），提交后由平台审核。',
  }
})

const rules = {
  realName: [{ required: true, message: '请填写真实姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请填写联系电话', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
  contactAddress: [{ required: true, message: '请填写联系地址', trigger: 'blur' }],
  idCardFront: [{ required: true, message: '请上传身份证正面', trigger: 'change' }],
}

function syncFormFromProvider() {
  const p = provider.value
  if (!p) {
    form.realName = ''
    form.phone = ''
    form.contactAddress = ''
    form.idCardFront = ''
    form.idCardFrontPreview = ''
    form.qualificationCert = ''
    form.qualificationCertPreview = ''
    return
  }
  form.realName = p.realName || p.nickname || ''
  form.phone = p.phone || ''
  form.contactAddress = p.contactAddress || ''
  form.idCardFrontPreview = p.idCardFront || ''
  form.qualificationCertPreview = p.qualificationCert || ''
  form.idCardFront = p.idCardFront || ''
  form.qualificationCert = p.qualificationCert || ''
}

async function beforeCertImageUpload(file, field) {
  if (isReadOnly.value) return false
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 3 * 1024 * 1024) {
    ElMessage.warning('图片不超过 3MB')
    return false
  }

  if (session.value?.useApi) {
    uploadLoading.value = field
    try {
      const previewUrl = await apiUploadServerCertImage(file)
      if (field === 'idCardFront') {
        form.idCardFront = previewUrl
        form.idCardFrontPreview = previewUrl
        formRef.value?.validateField('idCardFront')
      } else {
        form.qualificationCert = previewUrl
        form.qualificationCertPreview = previewUrl
      }
    } catch (err) {
      ElMessage.error(isApiError(err) ? err.message : '上传失败')
    } finally {
      uploadLoading.value = ''
    }
    return false
  }

  const reader = new FileReader()
  reader.onload = () => {
    const url = typeof reader.result === 'string' ? reader.result : ''
    if (field === 'idCardFront') {
      form.idCardFront = url
      form.idCardFrontPreview = url
      formRef.value?.validateField('idCardFront')
    } else {
      form.qualificationCert = url
      form.qualificationCertPreview = url
    }
  }
  reader.readAsDataURL(file)
  return false
}

function clearImage(field) {
  if (isReadOnly.value) return
  if (field === 'idCardFront') {
    form.idCardFront = ''
    form.idCardFrontPreview = ''
    formRef.value?.validateField('idCardFront')
  } else {
    form.qualificationCert = ''
    form.qualificationCertPreview = ''
  }
}

async function onSubmit() {
  if (!provider.value || !formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitting.value = true
  try {
    if (session.value?.useApi) {
      await apiSubmitServerCert({
        realName: form.realName,
        phone: form.phone,
        contactAddress: form.contactAddress,
        idCardFront: form.idCardFront,
        qualificationCert: form.qualificationCert || undefined,
      })
      await refreshCurrentServer()
    } else {
      const { submitProviderCert } = await import('@/data/serviceProvidersStore')
      const res = submitProviderCert(provider.value.id, {
        realName: form.realName,
        phone: form.phone,
        contactAddress: form.contactAddress,
        idCardFront: form.idCardFrontPreview,
        idCardBack: '',
        qualificationCert: form.qualificationCertPreview,
      })
      if (!res.ok) {
        ElMessage.error(res.message)
        return
      }
    }
    ElMessage.success('提交成功，请等待平台审核')
    syncFormFromProvider()
  } catch (e) {
    if (isApiError(e)) ElMessage.error(e.message)
    else ElMessage.error(e instanceof Error ? e.message : '提交失败')
  } finally {
    submitting.value = false
  }
}

watch(provider, syncFormFromProvider, { immediate: true })

watch(
  session,
  (u) => {
    if (u && u.role !== 'staff') {
      router.replace({ name: 'admin-dashboard' })
    }
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="!provider" class="staff-cert">
    <el-card shadow="never" class="staff-cert__card">
      <el-result
        icon="warning"
        title="未关联服务者档案"
        sub-title="当前账号无法提交实名认证，请使用已注册的服务者账号登录。"
      >
        <template #extra>
          <el-button type="primary" @click="router.push({ name: 'staff-home' })">返回首页</el-button>
        </template>
      </el-result>
    </el-card>
  </div>

  <div v-else class="staff-cert">
    <el-card shadow="never" class="staff-cert__card">
      <template #header>
        <div class="staff-cert__card-header">
          <span class="staff-cert__card-title">实名认证</span>
          <el-tag :type="providerCertTagType(certStatus)" effect="light" size="default">
            {{ providerCertListLabel(certStatus) }}
          </el-tag>
        </div>
      </template>

      <el-alert
        :type="statusAlert.type"
        :title="statusAlert.title"
        :description="statusAlert.desc"
        :closable="false"
        show-icon
        class="staff-cert__alert"
      />

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="110px"
        class="staff-cert__form"
        :disabled="isReadOnly"
        @submit.prevent
      >
        <el-form-item label="真实姓名" prop="realName" required>
          <el-input v-model="form.realName" placeholder="请输入真实姓名" maxlength="32" clearable />
        </el-form-item>

        <el-form-item label="联系电话" prop="phone" required>
          <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" clearable />
        </el-form-item>

        <el-form-item label="联系地址" prop="contactAddress" required>
          <el-input
            v-model="form.contactAddress"
            type="textarea"
            :rows="3"
            placeholder="请输入详细联系地址"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="身份证正面" prop="idCardFront" required>
          <div class="staff-cert__upload-wrap">
            <template v-if="form.idCardFrontPreview">
              <div class="staff-cert__preview">
                <el-image
                  :src="form.idCardFrontPreview"
                  fit="contain"
                  class="staff-cert__preview-img"
                  :preview-src-list="[form.idCardFrontPreview]"
                />
                <el-button
                  v-if="!isReadOnly"
                  type="danger"
                  link
                  class="staff-cert__remove"
                  @click="clearImage('idCardFront')"
                >
                  删除
                </el-button>
              </div>
            </template>
            <el-upload
              v-else-if="!isReadOnly"
              class="staff-cert__upload"
              :show-file-list="false"
              accept="image/*"
              :disabled="uploadLoading === 'idCardFront'"
              :before-upload="(file) => beforeCertImageUpload(file, 'idCardFront')"
            >
              <div class="staff-cert__upload-trigger">
                <el-icon :size="28"><Plus /></el-icon>
                <span>{{ uploadLoading === 'idCardFront' ? '上传中…' : '上传正面' }}</span>
              </div>
            </el-upload>
            <div v-else class="staff-cert__upload staff-cert__upload--empty">未上传</div>
          </div>
        </el-form-item>

        <el-form-item label="资格证书">
          <div class="staff-cert__upload-wrap">
            <template v-if="form.qualificationCertPreview">
              <div class="staff-cert__preview">
                <el-image
                  :src="form.qualificationCertPreview"
                  fit="contain"
                  class="staff-cert__preview-img"
                  :preview-src-list="[form.qualificationCertPreview]"
                />
                <el-button
                  v-if="!isReadOnly"
                  type="danger"
                  link
                  class="staff-cert__remove"
                  @click="clearImage('qualificationCert')"
                >
                  删除
                </el-button>
              </div>
            </template>
            <el-upload
              v-else-if="!isReadOnly"
              class="staff-cert__upload"
              :show-file-list="false"
              accept="image/*"
              :disabled="uploadLoading === 'qualificationCert'"
              :before-upload="(file) => beforeCertImageUpload(file, 'qualificationCert')"
            >
              <div class="staff-cert__upload-trigger">
                <el-icon :size="28"><Plus /></el-icon>
                <span>{{ uploadLoading === 'qualificationCert' ? '上传中…' : '上传证书（选填）' }}</span>
              </div>
            </el-upload>
            <div v-else class="staff-cert__upload staff-cert__upload--empty">未上传</div>
          </div>
        </el-form-item>
      </el-form>

      <div class="staff-cert__actions">
        <el-button v-if="canSubmit" type="primary" :loading="submitting" @click="onSubmit">
          提交认证
        </el-button>
        <el-button @click="router.push({ name: 'staff-home' })">返回首页</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.staff-cert {
  max-width: 720px;
  margin: 0 auto;
}

.staff-cert__card {
  border: none;
  border-radius: 8px;
}

.staff-cert__card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
}

.staff-cert__card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.staff-cert__card-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: #303133;
}

.staff-cert__alert {
  margin-bottom: 24px;
}

.staff-cert__form {
  padding-top: 4px;
}

.staff-cert__form :deep(.el-form-item__label) {
  font-weight: 500;
}

.staff-cert__upload-wrap {
  width: 100%;
}

.staff-cert__upload :deep(.el-upload) {
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.2s;
}

.staff-cert__upload :deep(.el-upload:hover) {
  border-color: #409eff;
}

.staff-cert__upload-trigger {
  width: 200px;
  height: 126px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #909399;
  font-size: 0.85rem;
  background: #fafafa;
}

.staff-cert__upload--empty {
  width: 200px;
  height: 126px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #e4e7ed;
  border-radius: 8px;
  color: #c0c4cc;
  font-size: 0.875rem;
  background: #f5f7fa;
}

.staff-cert__preview {
  position: relative;
  width: 200px;
}

.staff-cert__preview-img {
  width: 200px;
  height: 126px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  background: #f5f7fa;
}

.staff-cert__remove {
  margin-top: 6px;
  padding: 0;
}

.staff-cert__actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-left: 110px;
}
</style>
