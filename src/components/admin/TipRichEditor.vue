<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '请输入内容...' },
})

const emit = defineEmits(['update:modelValue'])

const editorRef = ref(null)
const isEmpty = ref(true)

function syncEmpty() {
  const el = editorRef.value
  if (!el) return
  const text = el.innerText.replace(/\u00a0/g, ' ').trim()
  isEmpty.value = !text
}

function emitHtml() {
  const html = editorRef.value?.innerHTML ?? ''
  emit('update:modelValue', html)
  syncEmpty()
}

function setHtml(html) {
  if (!editorRef.value) return
  editorRef.value.innerHTML = html || ''
  syncEmpty()
}

function exec(cmd, value) {
  editorRef.value?.focus()
  document.execCommand(cmd, false, value)
  emitHtml()
}

function onHeading(level) {
  exec('formatBlock', `h${level}`)
}

function onLink() {
  const url = window.prompt('请输入链接地址', 'https://')
  if (!url) return
  exec('createLink', url)
}

function onImageUpload(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片')
    return false
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('图片不超过 2MB')
    return false
  }
  const reader = new FileReader()
  reader.onload = () => {
    const src = typeof reader.result === 'string' ? reader.result : ''
    if (!src) return
    editorRef.value?.focus()
    document.execCommand('insertImage', false, src)
    emitHtml()
  }
  reader.readAsDataURL(file)
  return false
}

watch(
  () => props.modelValue,
  (val) => {
    if (!editorRef.value) return
    if (editorRef.value.innerHTML !== (val || '')) {
      setHtml(val || '')
    }
  },
)

onMounted(() => {
  nextTick(() => setHtml(props.modelValue))
})
</script>

<template>
  <div class="tip-rich-editor">
    <div class="tip-rich-editor__toolbar">
      <el-button-group>
        <el-button size="small" @click="onHeading(1)">H1</el-button>
        <el-button size="small" @click="onHeading(2)">H2</el-button>
        <el-button size="small" @click="onHeading(3)">H3</el-button>
      </el-button-group>
      <el-button-group>
        <el-button size="small" @click="exec('bold')">加粗</el-button>
        <el-button size="small" @click="exec('underline')">下划线</el-button>
        <el-button size="small" @click="exec('italic')">斜体</el-button>
        <el-button size="small" @click="exec('strikeThrough')">删除线</el-button>
      </el-button-group>
      <el-button-group>
        <el-button size="small" @click="exec('insertUnorderedList')">无序</el-button>
        <el-button size="small" @click="exec('insertOrderedList')">有序</el-button>
      </el-button-group>
      <el-button-group>
        <el-button size="small" @click="exec('justifyLeft')">左</el-button>
        <el-button size="small" @click="exec('justifyCenter')">中</el-button>
        <el-button size="small" @click="exec('justifyRight')">右</el-button>
      </el-button-group>
      <el-button size="small" @click="onLink">链接</el-button>
      <el-upload :show-file-list="false" :before-upload="onImageUpload" accept="image/*">
        <el-button size="small">图片</el-button>
      </el-upload>
    </div>
    <div
      ref="editorRef"
      class="tip-rich-editor__area"
      :class="{ 'is-empty': isEmpty }"
      contenteditable="true"
      :data-placeholder="placeholder"
      @input="emitHtml"
      @blur="emitHtml"
    />
  </div>
</template>

<style scoped>
.tip-rich-editor {
  width: 100%;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.tip-rich-editor__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 10px;
  background: #fafafa;
  border-bottom: 1px solid #ebeef5;
}

.tip-rich-editor__area {
  min-height: 220px;
  max-height: 360px;
  overflow-y: auto;
  padding: 12px 14px;
  font-size: 14px;
  line-height: 1.75;
  color: #303133;
  outline: none;
}

.tip-rich-editor__area.is-empty:empty::before,
.tip-rich-editor__area.is-empty:not(:focus):has(br:only-child)::before {
  content: attr(data-placeholder);
  color: #c0c4cc;
  pointer-events: none;
}

.tip-rich-editor__area :deep(img) {
  max-width: 100%;
  height: auto;
}

.tip-rich-editor__area :deep(p) {
  margin: 0 0 0.75em;
}

.tip-rich-editor__area :deep(p:last-child) {
  margin-bottom: 0;
}
</style>
