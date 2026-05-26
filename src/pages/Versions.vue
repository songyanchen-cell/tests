<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">版本管理</div>
      <div class="action-bar">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新增版本
        </el-button>
        <el-button @click="handleRecalculateAll">
          <el-icon><Refresh /></el-icon>
          重新计算评分
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-select v-model="filterPlatform" placeholder="筛选平台" clearable style="width: 120px">
        <el-option label="Android" value="Android" />
        <el-option label="iOS" value="iOS" />
      </el-select>
    </div>

    <el-table :data="filteredVersions" stripe v-loading="store.isLoading">
      <el-table-column prop="version" label="版本号" width="120" />
      <el-table-column prop="platform" label="平台" width="100">
        <template #default="{ row }">
          <el-tag :type="row.platform === 'Android' ? 'success' : 'primary'">
            {{ row.platform }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="releaseDate" label="发布日期" width="120" />
      <el-table-column prop="buildNumber" label="构建号" width="120" />
      <el-table-column prop="note" label="备注" min-width="150" show-overflow-tooltip />
      <el-table-column label="崩溃簇" width="100">
        <template #default="{ row }">
          {{ store.getCrashClustersByVersion(row.id!).length }}
        </template>
      </el-table-column>
      <el-table-column label="稳定分" width="100">
        <template #default="{ row }">
          <el-tag v-if="getScore(row.id!)" :type="getScoreTagType(row.id!)">
            {{ getScore(row.id!)?.score }}
          </el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="dialog-form">
        <el-form-item label="版本号" prop="version">
          <el-input v-model="formData.version" placeholder="如: 3.2.1" />
        </el-form-item>
        <el-form-item label="平台" prop="platform">
          <el-select v-model="formData.platform" style="width: 100%">
            <el-option label="Android" value="Android" />
            <el-option label="iOS" value="iOS" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布日期" prop="releaseDate">
          <el-date-picker
            v-model="formData.releaseDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="构建号" prop="buildNumber">
          <el-input v-model="formData.buildNumber" placeholder="可选" />
        </el-form-item>
        <el-form-item label="备注" prop="note">
          <el-input v-model="formData.note" type="textarea" rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import type { AppVersion, StabilityLevel } from '@/types'

const store = useAppStore()
const filterPlatform = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('新增版本')
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const formData = reactive<Partial<AppVersion>>({
  version: '',
  platform: 'Android',
  releaseDate: '',
  buildNumber: '',
  note: ''
})

const formRules: FormRules = {
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  platform: [{ required: true, message: '请选择平台', trigger: 'change' }],
  releaseDate: [{ required: true, message: '请选择发布日期', trigger: 'change' }]
}

const filteredVersions = computed(() => {
  if (!filterPlatform.value) return store.sortedVersions
  return store.sortedVersions.filter(v => v.platform === filterPlatform.value)
})

function getScore(versionId: number) {
  return store.stabilityScores.find(s => s.versionId === versionId)
}

function getScoreTagType(versionId: number): string {
  const score = getScore(versionId)
  if (!score) return 'info'
  if (score.score >= 80) return 'success'
  if (score.score >= 60) return 'warning'
  return 'danger'
}

function openAddDialog() {
  dialogTitle.value = '新增版本'
  editingId.value = null
  Object.assign(formData, {
    version: '',
    platform: 'Android',
    releaseDate: '',
    buildNumber: '',
    note: ''
  })
  dialogVisible.value = true
}

function openEditDialog(version: AppVersion) {
  dialogTitle.value = '编辑版本'
  editingId.value = version.id!
  Object.assign(formData, { ...version })
  dialogVisible.value = true
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    if (editingId.value) {
      await store.updateVersion({ ...formData, id: editingId.value } as AppVersion)
      ElMessage.success('更新成功')
    } else {
      await store.addVersion(formData as Omit<AppVersion, 'id'>)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
  } catch (error) {
    // validation failed
  }
}

async function handleDelete(version: AppVersion) {
  try {
    await ElMessageBox.confirm(`确定删除版本 ${version.version} 吗？`, '提示', {
      type: 'warning'
    })
    await store.deleteVersion(version.id!)
    ElMessage.success('删除成功')
  } catch {
    // cancelled
  }
}

async function handleRecalculateAll() {
  try {
    for (const v of store.versions) {
      await store.recalculateStabilityScore(v.id!)
    }
    ElMessage.success('评分已重新计算')
  } catch (error) {
    ElMessage.error('计算失败')
  }
}
</script>
