<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">复盘结论生成</div>
      <div class="action-bar">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新增复盘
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
    </div>

    <el-table :data="filteredPostmortems" stripe v-loading="store.isLoading">
      <el-table-column prop="versionId" label="版本" width="100">
        <template #default="{ row }">
          {{ getVersionName(row.versionId) }}
        </template>
      </el-table-column>
      <el-table-column prop="meetingDate" label="复盘日期" width="120" />
      <el-table-column prop="conclusion" label="结论摘要" min-width="300" show-overflow-tooltip />
      <el-table-column label="参与人员" width="150">
        <template #default="{ row }">
          <el-tag v-for="p in row.participants.slice(0, 2)" :key="p" size="small" style="margin-right: 4px;">
            {{ p }}
          </el-tag>
          <span v-if="row.participants.length > 2" style="color: #909399; font-size: 12px;">
            +{{ row.participants.length - 2 }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="行动项" width="100">
        <template #default="{ row }">
          <el-tag type="info">{{ row.actions.length }} 项</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="完成度" width="120">
        <template #default="{ row }">
          <el-progress
            :percentage="getActionProgress(row.actions)"
            :stroke-width="10"
            :status="getProgressStatus(row.actions)"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openViewDialog(row)">查看</el-button>
          <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="dialog-form">
        <el-form-item label="版本" prop="versionId">
          <el-select v-model="formData.versionId" style="width: 100%" :disabled="!!editingId">
            <el-option
              v-for="v in store.versions"
              :key="v.id"
              :label="v.version"
              :value="v.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="复盘日期" prop="meetingDate">
          <el-date-picker v-model="formData.meetingDate" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="结论" prop="conclusion">
          <el-input v-model="formData.conclusion" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="根因分析">
          <el-input v-model="formData.rootCause" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="影响范围">
          <el-input v-model="formData.impact" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="参与人员">
          <el-select v-model="formData.participants" multiple style="width: 100%">
            <el-option label="张三(客户端)" value="张三(客户端)" />
            <el-option label="李四(测试)" value="李四(测试)" />
            <el-option label="王五(产品)" value="王五(产品)" />
            <el-option label="赵六(后端)" value="赵六(后端)" />
            <el-option label="钱七(iOS)" value="钱七(iOS)" />
            <el-option label="孙八(Android)" value="孙八(Android)" />
          </el-select>
        </el-form-item>
        <el-form-item label="行动项">
          <div v-for="(action, index) in formData.actions" :key="index" class="action-item">
            <el-input v-model="action.description" placeholder="描述" style="flex: 1;" />
            <el-input v-model="action.owner" placeholder="负责人" style="width: 100px; margin-left: 8px;" />
            <el-date-picker v-model="action.dueDate" type="date" style="width: 130px; margin-left: 8px;" value-format="YYYY-MM-DD" />
            <el-select v-model="action.status" style="width: 100px; margin-left: 8px;">
              <el-option label="Open" value="open" />
              <el-option label="In Progress" value="in_progress" />
              <el-option label="Completed" value="completed" />
            </el-select>
            <el-button link type="danger" @click="removeAction(index)" style="margin-left: 8px;">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
          <el-button type="primary" link @click="addAction">
            <el-icon><Plus /></el-icon>
            添加行动项
          </el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="复盘详情" width="700px">
      <div v-if="viewData" class="postmortem-view">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="版本">{{ getVersionName(viewData.versionId) }}</el-descriptions-item>
          <el-descriptions-item label="复盘日期">{{ viewData.meetingDate }}</el-descriptions-item>
          <el-descriptions-item label="参与人员" :span="2">
            <el-tag v-for="p in viewData.participants" :key="p" style="margin-right: 4px;">
              {{ p }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>结论</el-divider>
        <div class="conclusion-text">{{ viewData.conclusion }}</div>

        <el-divider>根因分析</el-divider>
        <div class="root-cause-text">{{ viewData.rootCause || '暂无' }}</div>

        <el-divider>影响范围</el-divider>
        <div class="impact-text">{{ viewData.impact || '暂无' }}</div>

        <el-divider>行动项 ({{ viewData.actions.length }})</el-divider>
        <el-table :data="viewData.actions" size="small">
          <el-table-column prop="description" label="描述" min-width="200" />
          <el-table-column prop="owner" label="负责人" width="100" />
          <el-table-column prop="dueDate" label="截止日期" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getActionStatusType(row.status)" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import type { PostmortemNote, PostmortemAction } from '@/types'

const store = useAppStore()
const filterVersion = ref<number | null>(null)
const dialogVisible = ref(false)
const dialogTitle = ref('新增复盘')
const viewDialogVisible = ref(false)
const editingId = ref<number | null>(null)
const viewData = ref<PostmortemNote | null>(null)
const formRef = ref<FormInstance>()

const formData = reactive<Partial<PostmortemNote>>({
  versionId: undefined,
  conclusion: '',
  rootCause: '',
  impact: '',
  participants: [],
  meetingDate: '',
  actions: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
})

const formRules: FormRules = {
  versionId: [{ required: true, message: '请选择版本', trigger: 'change' }],
  conclusion: [{ required: true, message: '请输入结论', trigger: 'blur' }],
  meetingDate: [{ required: true, message: '请选择复盘日期', trigger: 'change' }]
}

const filteredPostmortems = computed(() => {
  if (!filterVersion.value) return store.postmortemNotes
  return store.postmortemNotes.filter(p => p.versionId === filterVersion.value)
})

function getVersionName(versionId: number): string {
  return store.getVersionById(versionId)?.version || '-'
}

function getActionProgress(actions: PostmortemAction[]): number {
  if (!actions.length) return 0
  const completed = actions.filter(a => a.status === 'completed').length
  return Math.round((completed / actions.length) * 100)
}

function getProgressStatus(actions: PostmortemAction[]): string {
  const progress = getActionProgress(actions)
  if (progress === 100) return 'success'
  if (progress >= 50) return 'warning'
  return ''
}

function getActionStatusType(status: string): string {
  const types: Record<string, string> = {
    open: 'info',
    in_progress: 'warning',
    completed: 'success',
    overdue: 'danger'
  }
  return types[status] || 'info'
}

function addAction() {
  if (!formData.actions) formData.actions = []
  formData.actions.push({
    id: Date.now().toString(),
    description: '',
    owner: '',
    status: 'open'
  })
}

function removeAction(index: number) {
  formData.actions?.splice(index, 1)
}

function openAddDialog() {
  dialogTitle.value = '新增复盘'
  editingId.value = null
  Object.assign(formData, {
    versionId: store.latestVersion?.id,
    conclusion: '',
    rootCause: '',
    impact: '',
    participants: [],
    meetingDate: new Date().toISOString().split('T')[0],
    actions: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
  dialogVisible.value = true
}

function openEditDialog(postmortem: PostmortemNote) {
  dialogTitle.value = '编辑复盘'
  editingId.value = postmortem.id!
  Object.assign(formData, { ...postmortem, actions: [...postmortem.actions.map(a => ({ ...a }))] })
  dialogVisible.value = true
}

function openViewDialog(postmortem: PostmortemNote) {
  viewData.value = postmortem
  viewDialogVisible.value = true
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    if (editingId.value) {
      await store.updatePostmortem({
        ...formData,
        id: editingId.value,
        updatedAt: new Date().toISOString()
      } as PostmortemNote)
    } else {
      await store.addPostmortem(formData as Omit<PostmortemNote, 'id'>)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
  } catch {
    // validation failed
  }
}
</script>

<style scoped lang="scss">
.action-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.postmortem-view {
  .conclusion-text,
  .root-cause-text,
  .impact-text {
    padding: 12px;
    background: #f5f7fa;
    border-radius: 4px;
    line-height: 1.6;
  }
}
</style>
