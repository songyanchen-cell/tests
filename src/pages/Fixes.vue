<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">修复候选优先级</div>
      <div class="action-bar">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新增修复候选
        </el-button>
      </div>
    </div>

    <el-row :gutter="16" class="card-grid">
      <el-col :xs="24" :sm="8">
        <div class="stat-card warning">
          <div class="stat-label">待处理</div>
          <div class="stat-value">{{ statusCount.pending }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="8">
        <div class="stat-card">
          <div class="stat-label">调查中</div>
          <div class="stat-value">{{ statusCount.investigating }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="8">
        <div class="stat-card success">
          <div class="stat-label">已确认</div>
          <div class="stat-value">{{ statusCount.confirmed }}</div>
        </div>
      </el-col>
    </el-row>

    <div class="filter-bar">
      <el-select v-model="filterStatus" placeholder="筛选状态" clearable style="width: 140px">
        <el-option label="Pending" value="pending" />
        <el-option label="Investigating" value="investigating" />
        <el-option label="Confirmed" value="confirmed" />
        <el-option label="Fixing" value="fixing" />
        <el-option label="Fixed" value="fixed" />
        <el-option label="Wontfix" value="wontfix" />
        <el-option label="Duplicate" value="duplicate" />
      </el-select>
      <el-select v-model="filterPriority" placeholder="筛选优先级" clearable style="width: 120px">
        <el-option label="P0" value="P0" />
        <el-option label="P1" value="P1" />
        <el-option label="P2" value="P2" />
        <el-option label="P3" value="P3" />
      </el-select>
      <el-select v-model="filterRepro" placeholder="复现路径" clearable style="width: 120px">
        <el-option label="有" value="true" />
        <el-option label="无" value="false" />
      </el-select>
      <el-input v-model="searchText" placeholder="搜索标题" style="width: 200px" clearable />
    </div>

    <el-table :data="filteredFixes" stripe v-loading="store.isLoading">
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="clusterId" label="崩溃簇" width="200">
        <template #default="{ row }">
          <span class="crash-signature" style="max-width: 180px;">
            {{ getClusterSummary(row.clusterId) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="owner" label="负责人" width="100" />
      <el-table-column prop="priority" label="优先级" width="80">
        <template #default="{ row }">
          <el-tag :class="['priority-badge', row.priority]" size="small">
            {{ row.priority }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="fixVersion" label="修复版本" width="100" />
      <el-table-column prop="hasReproductionPath" label="复现路径" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.hasReproductionPath" type="success" size="small">有</el-tag>
          <el-tag v-else type="info" size="small">无</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="dueDate" label="截止日期" width="120" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="dialog-form">
        <el-form-item label="崩溃簇" prop="clusterId">
          <el-select v-model="formData.clusterId" style="width: 100%">
            <el-option
              v-for="c in store.crashClusters"
              :key="c.id"
              :label="c.stackSummary"
              :value="c.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="formData.title" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="负责人" prop="owner">
          <el-input v-model="formData.owner" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="formData.priority" style="width: 100%">
            <el-option label="P0" value="P0" />
            <el-option label="P1" value="P1" />
            <el-option label="P2" value="P2" />
            <el-option label="P3" value="P3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" style="width: 100%">
            <el-option label="Pending" value="pending" />
            <el-option label="Investigating" value="investigating" />
            <el-option label="Confirmed" value="confirmed" />
            <el-option label="Fixing" value="fixing" />
            <el-option label="Fixed" value="fixed" />
            <el-option label="Wontfix" value="wontfix" />
            <el-option label="Duplicate" value="duplicate" />
          </el-select>
        </el-form-item>
        <el-form-item label="修复版本">
          <el-input v-model="formData.fixVersion" />
        </el-form-item>
        <el-form-item label="截止日期" prop="dueDate">
          <el-date-picker v-model="formData.dueDate" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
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
import { Plus } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import type { FixCandidate } from '@/types'
import { getStatusType } from '@/utils/calculations'

const store = useAppStore()
const filterStatus = ref('')
const filterPriority = ref('')
const filterRepro = ref('')
const searchText = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('新增修复候选')
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const formData = reactive<Partial<FixCandidate>>({
  clusterId: undefined,
  title: '',
  description: '',
  owner: '',
  priority: 'P2',
  status: 'pending',
  fixVersion: '',
  dueDate: '',
  hasReproductionPath: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
})

const formRules: FormRules = {
  clusterId: [{ required: true, message: '请选择崩溃簇', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  owner: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const filteredFixes = computed(() => {
  let fixes = store.fixCandidates
  if (filterStatus.value) {
    fixes = fixes.filter(f => f.status === filterStatus.value)
  }
  if (filterPriority.value) {
    fixes = fixes.filter(f => f.priority === filterPriority.value)
  }
  if (filterRepro.value) {
    const hasRepro = filterRepro.value === 'true'
    fixes = fixes.filter(f => f.hasReproductionPath === hasRepro)
  }
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    fixes = fixes.filter(f => f.title.toLowerCase().includes(search))
  }
  return fixes.sort((a, b) => {
    const priorityOrder = { P0: 0, P1: 1, P2: 2, P3: 3 }
    return (priorityOrder[a.priority] || 4) - (priorityOrder[b.priority] || 4)
  })
})

const statusCount = computed(() => {
  const counts: Record<string, number> = {
    pending: 0,
    investigating: 0,
    confirmed: 0,
    fixing: 0,
    fixed: 0,
    wontfix: 0,
    duplicate: 0
  }
  store.fixCandidates.forEach(f => {
    counts[f.status] = (counts[f.status] || 0) + 1
  })
  return counts
})

function getClusterSummary(clusterId: number): string {
  const cluster = store.crashClusters.find(c => c.id === clusterId)
  return cluster?.stackSummary || '-'
}

function openAddDialog() {
  dialogTitle.value = '新增修复候选'
  editingId.value = null
  Object.assign(formData, {
    clusterId: undefined,
    title: '',
    description: '',
    owner: '',
    priority: 'P2',
    status: 'pending',
    fixVersion: '',
    dueDate: '',
    hasReproductionPath: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
  dialogVisible.value = true
}

function openEditDialog(fix: FixCandidate) {
  dialogTitle.value = '编辑修复候选'
  editingId.value = fix.id!
  Object.assign(formData, { ...fix })
  dialogVisible.value = true
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    if (editingId.value) {
      await store.updateFixCandidate({
        ...formData,
        id: editingId.value,
        updatedAt: new Date().toISOString()
      } as FixCandidate)
    } else {
      await store.addFixCandidate(formData as Omit<FixCandidate, 'id'>)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
  } catch (error) {
    if ((error as Error).message?.includes('未关联复现路径')) {
      ElMessage.error('未关联复现路径的修复候选不能标记为已确认')
    }
  }
}

async function handleDelete(fix: FixCandidate) {
  try {
    await ElMessageBox.confirm(`确定删除 "${fix.title}" 吗？`, '提示', { type: 'warning' })
    await store.deleteFixCandidate(fix.id!)
    ElMessage.success('删除成功')
  } catch {
    // cancelled
  }
}
</script>
