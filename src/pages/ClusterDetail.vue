<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">崩溃簇详情</div>
      <div class="action-bar">
        <el-button @click="router.back()">返回</el-button>
        <el-button type="primary" @click="openEditDialog">编辑</el-button>
      </div>
    </div>

    <div v-if="detail">
      <el-row :gutter="16" class="card-grid">
        <el-col :xs="24" :md="8">
          <el-card>
            <template #header>基本信息</template>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="签名">
                <span class="crash-signature" style="max-width: 300px; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  {{ detail.signature }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="堆栈摘要">{{ detail.stackSummary }}</el-descriptions-item>
              <el-descriptions-item label="崩溃次数">
                <el-tag type="danger" size="large">{{ detail.count }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="严重性">
                <el-tag :class="['severity-badge', detail.severity]" effect="dark">
                  {{ detail.severity.toUpperCase() }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="类型">
                <el-tag :type="detail.isNative ? 'warning' : 'info'">
                  {{ detail.isNative ? 'Native' : 'Java' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="版本">{{ getVersionName(detail.versionId) }}</el-descriptions-item>
              <el-descriptions-item label="首次发生">{{ formatDate(detail.firstOccurrence) }}</el-descriptions-item>
              <el-descriptions-item label="最近发生">{{ formatDate(detail.lastOccurrence) }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="8">
          <el-card header="受影响机型">
            <div v-if="detail.deviceModels.length">
              <el-tag
                v-for="model in detail.deviceModels"
                :key="model.id"
                style="margin: 4px;"
                type="info"
              >
                {{ model.brand }} {{ model.model }}
              </el-tag>
            </div>
            <el-empty v-else description="暂无数据" :image-size="60" />
          </el-card>
        </el-col>

        <el-col :xs="24" :md="8">
          <el-card header="关联反馈">
            <div v-if="detail.relatedFeedbacks.length">
              <el-table :data="detail.relatedFeedbacks" size="small" max-height="250">
                <el-table-column prop="ticketNo" label="工单号" width="120" />
                <el-table-column prop="summary" label="摘要" show-overflow-tooltip />
                <el-table-column prop="status" label="状态" width="80">
                  <template #default="{ row }">
                    <el-tag :type="getStatusType(row.status)" size="small">
                      {{ row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <el-empty v-else description="暂无关联反馈" :image-size="60" />
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="24">
          <el-card header="复现路径">
            <div v-if="detail.reproductionSteps.length">
              <ol class="repro-steps">
                <li v-for="step in detail.reproductionSteps" :key="step.id" class="step-item">
                  <div>{{ step.description }}</div>
                  <div v-if="step.expectedResult" style="color: #909399; font-size: 12px;">
                    预期: {{ step.expectedResult }}
                  </div>
                </li>
              </ol>
            </div>
            <el-empty v-else description="暂无复现路径" :image-size="60">
              <template #extra>
                <el-button type="primary" size="small" @click="openAddReproDialog">添加复现步骤</el-button>
              </template>
            </el-empty>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="16" style="margin-top: 16px;">
        <el-col :span="24">
          <el-card header="修复候选">
            <div class="action-bar" style="margin-bottom: 12px;">
              <el-button type="primary" size="small" @click="openAddFixDialog">
                <el-icon><Plus /></el-icon>
                新增修复候选
              </el-button>
            </div>
            <el-table v-if="detail.fixCandidates.length" :data="detail.fixCandidates" stripe>
              <el-table-column prop="title" label="标题" min-width="150" />
              <el-table-column prop="owner" label="负责人" width="100" />
              <el-table-column prop="priority" label="优先级" width="80">
                <template #default="{ row }">
                  <el-tag :class="['priority-badge', row.priority]" size="small">
                    {{ row.priority }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="fixVersion" label="修复版本" width="100" />
              <el-table-column label="复现路径" width="100">
                <template #default="{ row }">
                  <el-tag v-if="row.hasReproductionPath" type="success" size="small">有</el-tag>
                  <el-tag v-else type="info" size="small">无</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150">
                <template #default="{ row }">
                  <el-button link type="primary" size="small" @click="openEditFixDialog(row)">编辑</el-button>
                  <el-button link type="danger" size="small" @click="handleDeleteFix(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-else description="暂无修复候选" :image-size="60" />
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-empty v-else description="加载中..." />

    <el-dialog v-model="reproDialogVisible" title="添加复现步骤" width="500px">
      <el-form ref="reproFormRef" :model="reproFormData" label-width="100px">
        <el-form-item label="步骤描述" prop="description">
          <el-input v-model="reproFormData.description" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="预期结果" prop="expectedResult">
          <el-input v-model="reproFormData.expectedResult" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reproDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAddRepro">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="fixDialogVisible" :title="fixDialogTitle" width="500px">
      <el-form ref="fixFormRef" :model="fixFormData" :rules="fixFormRules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="fixFormData.title" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="fixFormData.description" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="负责人" prop="owner">
          <el-input v-model="fixFormData.owner" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="fixFormData.priority" style="width: 100%">
            <el-option label="P0" value="P0" />
            <el-option label="P1" value="P1" />
            <el-option label="P2" value="P2" />
            <el-option label="P3" value="P3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="fixFormData.status" style="width: 100%">
            <el-option label="待处理" value="pending" />
            <el-option label="调查中" value="investigating" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="修复中" value="fixing" />
            <el-option label="已修复" value="fixed" />
            <el-option label="不修复" value="wontfix" />
            <el-option label="重复" value="duplicate" />
          </el-select>
        </el-form-item>
        <el-form-item label="修复版本" prop="fixVersion">
          <el-input v-model="fixFormData.fixVersion" />
        </el-form-item>
        <el-form-item label="截止日期" prop="dueDate">
          <el-date-picker v-model="fixFormData.dueDate" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fixDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveFix">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import type { FixCandidate, ReproductionStep } from '@/types'
import { formatDate, getStatusType } from '@/utils/calculations'

const route = useRoute()
const router = useRouter()
const store = useAppStore()

const detail = computed(() => {
  const id = Number(route.params.id)
  return store.getCrashClusterDetail(id)
})

const reproDialogVisible = ref(false)
const reproFormRef = ref<FormInstance>()
const reproFormData = reactive<Partial<ReproductionStep>>({
  description: '',
  expectedResult: '',
  stepOrder: 1
})

const fixDialogVisible = ref(false)
const fixDialogTitle = ref('新增修复候选')
const fixFormRef = ref<FormInstance>()
const editingFixId = ref<number | null>(null)
const fixFormData = reactive<Partial<FixCandidate>>({
  title: '',
  description: '',
  owner: '',
  priority: 'P2',
  status: 'pending',
  hasReproductionPath: false,
  fixVersion: ''
})

const fixFormRules: FormRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  owner: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

onMounted(() => {
  if (detail.value) {
    reproFormData.stepOrder = detail.value.reproductionSteps.length + 1
  }
})

function getVersionName(versionId: number): string {
  return store.getVersionById(versionId)?.version || '-'
}

function openEditDialog() {
  // Edit cluster
}

function openAddReproDialog() {
  if (detail.value) {
    reproFormData.stepOrder = detail.value.reproductionSteps.length + 1
  }
  reproFormData.description = ''
  reproFormData.expectedResult = ''
  reproDialogVisible.value = true
}

async function handleAddRepro() {
  if (!detail.value) return
  await store.addReproductionStep({
    clusterId: detail.value.id!,
    stepOrder: reproFormData.stepOrder!,
    description: reproFormData.description!,
    expectedResult: reproFormData.expectedResult
  })
  ElMessage.success('添加成功')
  reproDialogVisible.value = false
}

function openAddFixDialog() {
  fixDialogTitle.value = '新增修复候选'
  editingFixId.value = null
  Object.assign(fixFormData, {
    title: '',
    description: '',
    owner: '',
    priority: 'P2',
    status: 'pending',
    hasReproductionPath: detail.value?.reproductionSteps.length ? true : false,
    fixVersion: ''
  })
  fixDialogVisible.value = true
}

function openEditFixDialog(fix: FixCandidate) {
  fixDialogTitle.value = '编辑修复候选'
  editingFixId.value = fix.id!
  Object.assign(fixFormData, { ...fix })
  fixDialogVisible.value = true
}

async function handleSaveFix() {
  if (!fixFormRef.value || !detail.value) return
  try {
    await fixFormRef.value.validate()
    const hasRepro = detail.value.reproductionSteps.length > 0
    const data = {
      ...fixFormData,
      clusterId: detail.value.id!,
      hasReproductionPath: hasRepro || fixFormData.hasReproductionPath!,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as Omit<FixCandidate, 'id'>

    if (editingFixId.value) {
      await store.updateFixCandidate({ ...data, id: editingFixId.value } as FixCandidate)
    } else {
      await store.addFixCandidate(data)
    }
    ElMessage.success('保存成功')
    fixDialogVisible.value = false
  } catch (error) {
    if ((error as Error).message?.includes('未关联复现路径')) {
      ElMessage.error('未关联复现路径的修复候选不能标记为已确认')
    }
  }
}

async function handleDeleteFix(fix: FixCandidate) {
  try {
    await ElMessageBox.confirm('确定删除此修复候选？', '提示', { type: 'warning' })
    await store.deleteFixCandidate(fix.id!)
    ElMessage.success('删除成功')
  } catch {
    // cancelled
  }
}
</script>
