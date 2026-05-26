<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">客服反馈关联</div>
      <div class="action-bar">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新增反馈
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
      <el-select v-model="filterStatus" placeholder="筛选状态" clearable style="width: 120px">
        <el-option label="Open" value="open" />
        <el-option label="Processing" value="processing" />
        <el-option label="Resolved" value="resolved" />
        <el-option label="Closed" value="closed" />
      </el-select>
      <el-select v-model="filterSource" placeholder="筛选来源" clearable style="width: 120px">
        <el-option label="Phone" value="phone" />
        <el-option label="App" value="app" />
        <el-option label="Web" value="web" />
        <el-option label="Wechat" value="wechat" />
      </el-select>
      <el-input v-model="searchText" placeholder="搜索工单号/摘要" style="width: 200px" clearable />
    </div>

    <el-table :data="filteredFeedbacks" stripe v-loading="store.isLoading">
      <el-table-column prop="ticketNo" label="工单号" width="140" />
      <el-table-column prop="summary" label="问题摘要" min-width="200" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="source" label="来源" width="80">
        <template #default="{ row }">
          <el-tag size="small">{{ row.source }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="appVersionId" label="版本" width="100">
        <template #default="{ row }">
          {{ getVersionName(row.appVersionId) }}
        </template>
      </el-table-column>
      <el-table-column prop="crashClusterId" label="关联崩溃" width="120">
        <template #default="{ row }">
          <span v-if="row.crashClusterId" class="crash-signature" style="max-width: 100px;">
            {{ getClusterSignature(row.crashClusterId) }}
          </span>
          <el-tag v-else type="info" size="small">未关联</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="120">
        <template #default="{ row }">
          {{ formatDate(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="dialog-form">
        <el-form-item label="工单号" prop="ticketNo">
          <el-input v-model="formData.ticketNo" />
        </el-form-item>
        <el-form-item label="问题摘要" prop="summary">
          <el-input v-model="formData.summary" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="详细描述">
          <el-input v-model="formData.description" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="版本" prop="appVersionId">
          <el-select v-model="formData.appVersionId" style="width: 100%">
            <el-option
              v-for="v in store.versions"
              :key="v.id"
              :label="v.version"
              :value="v.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关联崩溃">
          <el-select v-model="formData.crashClusterId" style="width: 100%" clearable>
            <el-option
              v-for="c in store.crashClusters"
              :key="c.id"
              :label="c.stackSummary"
              :value="c.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" style="width: 100%">
            <el-option label="Open" value="open" />
            <el-option label="Processing" value="processing" />
            <el-option label="Resolved" value="resolved" />
            <el-option label="Closed" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="来源" prop="source">
          <el-select v-model="formData.source" style="width: 100%">
            <el-option label="Phone" value="phone" />
            <el-option label="App" value="app" />
            <el-option label="Web" value="web" />
            <el-option label="Wechat" value="wechat" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户ID">
          <el-input v-model="formData.customerId" />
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
import type { SupportFeedback } from '@/types'
import { formatDate, getStatusType } from '@/utils/calculations'

const store = useAppStore()
const filterVersion = ref<number | null>(null)
const filterStatus = ref('')
const filterSource = ref('')
const searchText = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('新增反馈')
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const formData = reactive<Partial<SupportFeedback>>({
  ticketNo: '',
  summary: '',
  description: '',
  appVersionId: undefined,
  crashClusterId: undefined,
  status: 'open',
  source: 'app',
  customerId: '',
  createTime: new Date().toISOString()
})

const formRules: FormRules = {
  ticketNo: [{ required: true, message: '请输入工单号', trigger: 'blur' }],
  summary: [{ required: true, message: '请输入问题摘要', trigger: 'blur' }],
  appVersionId: [{ required: true, message: '请选择版本', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  source: [{ required: true, message: '请选择来源', trigger: 'change' }]
}

const filteredFeedbacks = computed(() => {
  let feedbacks = store.supportFeedbacks
  if (filterVersion.value) {
    feedbacks = feedbacks.filter(f => f.appVersionId === filterVersion.value)
  }
  if (filterStatus.value) {
    feedbacks = feedbacks.filter(f => f.status === filterStatus.value)
  }
  if (filterSource.value) {
    feedbacks = feedbacks.filter(f => f.source === filterSource.value)
  }
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    feedbacks = feedbacks.filter(f =>
      f.ticketNo.toLowerCase().includes(search) ||
      f.summary.toLowerCase().includes(search)
    )
  }
  return feedbacks.sort((a, b) =>
    new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
  )
})

function getVersionName(versionId: number): string {
  return store.getVersionById(versionId)?.version || '-'
}

function getClusterSignature(clusterId: number): string {
  const cluster = store.crashClusters.find(c => c.id === clusterId)
  return cluster?.stackSummary || '-'
}

function openAddDialog() {
  dialogTitle.value = '新增反馈'
  editingId.value = null
  Object.assign(formData, {
    ticketNo: '',
    summary: '',
    description: '',
    appVersionId: store.latestVersion?.id,
    crashClusterId: undefined,
    status: 'open',
    source: 'app',
    customerId: '',
    createTime: new Date().toISOString()
  })
  dialogVisible.value = true
}

function openEditDialog(feedback: SupportFeedback) {
  dialogTitle.value = '编辑反馈'
  editingId.value = feedback.id!
  Object.assign(formData, { ...feedback })
  dialogVisible.value = true
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    if (editingId.value) {
      await store.updateFeedback({ ...formData, id: editingId.value } as SupportFeedback)
      ElMessage.success('更新成功')
    } else {
      await store.addFeedback(formData as Omit<SupportFeedback, 'id'>)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
  } catch {
    // validation failed
  }
}

async function handleDelete(feedback: SupportFeedback) {
  try {
    await ElMessageBox.confirm(`确定删除工单 ${feedback.ticketNo} 吗？`, '提示', { type: 'warning' })
    await store.deleteFeedback(feedback.id!)
    ElMessage.success('删除成功')
  } catch {
    // cancelled
  }
}
</script>
