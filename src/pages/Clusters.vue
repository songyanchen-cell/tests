<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">崩溃簇</div>
      <div class="action-bar">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新增崩溃簇
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-select v-model="filterVersion" placeholder="筛选版本" clearable style="width: 150px">
        <el-option
          v-for="v in store.versions"
          :key="v.id"
          :label="v.version"
          :value="v.id"
        />
      </el-select>
      <el-select v-model="filterSeverity" placeholder="筛选严重性" clearable style="width: 120px">
        <el-option label="Critical" value="critical" />
        <el-option label="High" value="high" />
        <el-option label="Medium" value="medium" />
        <el-option label="Low" value="low" />
      </el-select>
      <el-input v-model="searchText" placeholder="搜索堆栈摘要" style="width: 200px" clearable />
    </div>

    <el-table :data="filteredClusters" stripe v-loading="store.isLoading">
      <el-table-column prop="signature" label="崩溃签名" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="crash-signature">{{ row.signature }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="count" label="崩溃次数" width="120" sortable>
        <template #default="{ row }">
          <el-tag type="danger">{{ row.count }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="severity" label="严重性" width="100">
        <template #default="{ row }">
          <el-tag :class="['severity-badge', row.severity]" effect="dark">
            {{ row.severity.toUpperCase() }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="isNative" label="类型" width="80">
        <template #default="{ row }">
          <el-tag :type="row.isNative ? 'warning' : 'info'">
            {{ row.isNative ? 'Native' : 'Java' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="versionId" label="版本" width="100">
        <template #default="{ row }">
          {{ getVersionName(row.versionId) }}
        </template>
      </el-table-column>
      <el-table-column prop="lastOccurrence" label="最近发生" width="120">
        <template #default="{ row }">
          {{ formatDate(row.lastOccurrence) }}
        </template>
      </el-table-column>
      <el-table-column label="修复候选" width="100">
        <template #default="{ row }">
          {{ getFixCount(row.id!) }}
        </template>
      </el-table-column>
      <el-table-column label="复现路径" width="100">
        <template #default="{ row }">
          <el-tag v-if="hasRepro(row.id!)" type="success">有</el-tag>
          <el-tag v-else type="info">无</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="goToDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="新增崩溃簇" width="600px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="dialog-form">
        <el-form-item label="崩溃签名" prop="signature">
          <el-input v-model="formData.signature" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="堆栈摘要" prop="stackSummary">
          <el-input v-model="formData.stackSummary" />
        </el-form-item>
        <el-form-item label="崩溃次数" prop="count">
          <el-input-number v-model="formData.count" :min="1" />
        </el-form-item>
        <el-form-item label="严重性" prop="severity">
          <el-select v-model="formData.severity" style="width: 100%">
            <el-option label="Critical" value="critical" />
            <el-option label="High" value="high" />
            <el-option label="Medium" value="medium" />
            <el-option label="Low" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="版本" prop="versionId">
          <el-select v-model="formData.versionId" style="width: 100%">
            <el-option
              v-for="v in store.versions"
              :key="v.id"
              :label="v.version"
              :value="v.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="受影响机型" prop="deviceModelIds">
          <el-select v-model="formData.deviceModelIds" multiple style="width: 100%">
            <el-option
              v-for="d in store.deviceModels"
              :key="d.id"
              :label="`${d.brand} ${d.model}`"
              :value="d.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Native崩溃">
          <el-switch v-model="formData.isNative" />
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
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import type { CrashCluster } from '@/types'
import { formatDate } from '@/utils/calculations'

const router = useRouter()
const store = useAppStore()
const filterVersion = ref<number | null>(null)
const filterSeverity = ref('')
const searchText = ref('')
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()

const formData = reactive<Partial<CrashCluster>>({
  signature: '',
  stackSummary: '',
  count: 1,
  severity: 'medium',
  versionId: undefined,
  deviceModelIds: [],
  isNative: false,
  firstOccurrence: new Date().toISOString(),
  lastOccurrence: new Date().toISOString()
})

const formRules: FormRules = {
  signature: [{ required: true, message: '请输入崩溃签名', trigger: 'blur' }],
  count: [{ required: true, message: '请输入崩溃次数', trigger: 'blur' }],
  versionId: [{ required: true, message: '请选择版本', trigger: 'change' }]
}

const filteredClusters = computed(() => {
  let clusters = store.crashClusters
  if (filterVersion.value) {
    clusters = clusters.filter(c => c.versionId === filterVersion.value)
  }
  if (filterSeverity.value) {
    clusters = clusters.filter(c => c.severity === filterSeverity.value)
  }
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    clusters = clusters.filter(c =>
      c.signature.toLowerCase().includes(search) ||
      c.stackSummary.toLowerCase().includes(search)
    )
  }
  return clusters.sort((a, b) => b.count - a.count)
})

function getVersionName(versionId: number): string {
  const version = store.getVersionById(versionId)
  return version?.version || '-'
}

function getFixCount(clusterId: number): number {
  return store.fixCandidates.filter(f => f.clusterId === clusterId).length
}

function hasRepro(clusterId: number): boolean {
  return store.reproductionSteps.some(r => r.clusterId === clusterId)
}

function goToDetail(cluster: CrashCluster) {
  router.push(`/clusters/${cluster.id}`)
}

function openAddDialog() {
  Object.assign(formData, {
    signature: '',
    stackSummary: '',
    count: 1,
    severity: 'medium',
    versionId: store.latestVersion?.id,
    deviceModelIds: [],
    isNative: false,
    firstOccurrence: new Date().toISOString(),
    lastOccurrence: new Date().toISOString()
  })
  dialogVisible.value = true
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    await store.addCrashCluster(formData as Omit<CrashCluster, 'id'>)
    ElMessage.success('添加成功')
    dialogVisible.value = false
  } catch {
    // validation failed
  }
}
</script>
