<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">机型影响矩阵</div>
      <div class="action-bar">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新增机型
        </el-button>
      </div>
    </div>

    <el-row :gutter="16" class="card-grid">
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card info">
          <div class="stat-label">总机型数</div>
          <div class="stat-value">{{ store.deviceModels.length }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card warning">
          <div class="stat-label">高市占机型</div>
          <div class="stat-value">{{ highMarketShareCount }}</div>
          <div class="stat-desc">市占率 > 5%</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card">
          <div class="stat-label">总崩溃次数</div>
          <div class="stat-value">{{ totalCrashes }}</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card success">
          <div class="stat-label">平均影响分</div>
          <div class="stat-value">{{ avgImpactScore }}</div>
        </div>
      </el-col>
    </el-row>

    <el-card style="margin-top: 16px;">
      <template #header>按影响分排序</template>
      <el-table :data="deviceImpactDetails" stripe v-loading="store.isLoading">
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="model" label="型号" width="140" />
        <el-table-column prop="os" label="系统" width="80" />
        <el-table-column prop="osVersion" label="系统版本" width="100" />
        <el-table-column prop="marketShare" label="市占率%" width="100">
          <template #default="{ row }">
            {{ row.marketShare.toFixed(1) }}%
            <el-tag v-if="row.marketShare > 5" type="danger" size="small" style="margin-left: 4px;">
              高
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="crashCount" label="崩溃次数" width="100">
          <template #default="{ row }">
            <span :class="['crash-count', getCrashClass(row.crashCount)]">
              {{ row.crashCount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="impactScore" label="影响分" width="100" sortable>
          <template #default="{ row }">
            <el-tag :type="getImpactTagType(row.impactScore)">
              {{ row.impactScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="chip" label="芯片" width="150" show-overflow-tooltip />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card style="margin-top: 16px;">
      <template #header>品牌分布</template>
      <div class="brand-distribution">
        <div v-for="brand in brandDistribution" :key="brand.name" class="brand-item">
          <div class="brand-name">{{ brand.name }}</div>
          <el-progress :percentage="brand.percentage" :stroke-width="16" />
          <div class="brand-count">{{ brand.count }} 款机型</div>
        </div>
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="dialog-form">
        <el-form-item label="品牌" prop="brand">
          <el-input v-model="formData.brand" />
        </el-form-item>
        <el-form-item label="型号" prop="model">
          <el-input v-model="formData.model" />
        </el-form-item>
        <el-form-item label="系统" prop="os">
          <el-select v-model="formData.os" style="width: 100%">
            <el-option label="Android" value="Android" />
            <el-option label="iOS" value="iOS" />
          </el-select>
        </el-form-item>
        <el-form-item label="系统版本" prop="osVersion">
          <el-input v-model="formData.osVersion" />
        </el-form-item>
        <el-form-item label="市占率%" prop="marketShare">
          <el-input-number v-model="formData.marketShare" :precision="1" :step="0.1" :min="0" :max="100" />
        </el-form-item>
        <el-form-item label="崩溃次数" prop="crashCount">
          <el-input-number v-model="formData.crashCount" :min="0" />
        </el-form-item>
        <el-form-item label="分辨率">
          <el-input v-model="formData.resolution" />
        </el-form-item>
        <el-form-item label="芯片">
          <el-input v-model="formData.chip" />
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
import type { DeviceModel } from '@/types'

const store = useAppStore()
const dialogVisible = ref(false)
const dialogTitle = ref('新增机型')
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const formData = reactive<Partial<DeviceModel>>({
  brand: '',
  model: '',
  os: 'Android',
  osVersion: '',
  marketShare: 0,
  crashCount: 0,
  resolution: '',
  chip: ''
})

const formRules: FormRules = {
  brand: [{ required: true, message: '请输入品牌', trigger: 'blur' }],
  model: [{ required: true, message: '请输入型号', trigger: 'blur' }],
  os: [{ required: true, message: '请选择系统', trigger: 'change' }],
  osVersion: [{ required: true, message: '请输入系统版本', trigger: 'blur' }],
  marketShare: [{ required: true, message: '请输入市占率', trigger: 'blur' }]
}

const deviceImpactDetails = computed(() => store.getDeviceImpactDetails())

const highMarketShareCount = computed(() =>
  store.deviceModels.filter(d => d.marketShare > 5).length
)

const totalCrashes = computed(() =>
  store.deviceModels.reduce((sum, d) => sum + d.crashCount, 0)
)

const avgImpactScore = computed(() => {
  const details = deviceImpactDetails.value
  if (!details.length) return 0
  const sum = details.reduce((s, d) => s + d.impactScore, 0)
  return (sum / details.length).toFixed(1)
})

const brandDistribution = computed(() => {
  const brands = new Map<string, number>()
  store.deviceModels.forEach(d => {
    brands.set(d.brand, (brands.get(d.brand) || 0) + 1)
  })
  const total = store.deviceModels.length
  return Array.from(brands.entries())
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100)
    }))
    .sort((a, b) => b.count - a.count)
})

function getCrashClass(count: number): string {
  if (count > 150) return 'high'
  if (count > 50) return 'medium'
  return 'low'
}

function getImpactTagType(score: number): string {
  if (score >= 80) return 'danger'
  if (score >= 50) return 'warning'
  return 'success'
}

function openAddDialog() {
  dialogTitle.value = '新增机型'
  editingId.value = null
  Object.assign(formData, {
    brand: '',
    model: '',
    os: 'Android',
    osVersion: '',
    marketShare: 0,
    crashCount: 0,
    resolution: '',
    chip: ''
  })
  dialogVisible.value = true
}

function openEditDialog(device: DeviceModel) {
  dialogTitle.value = '编辑机型'
  editingId.value = device.id!
  Object.assign(formData, { ...device })
  dialogVisible.value = true
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    if (editingId.value) {
      await store.updateDeviceModel({ ...formData, id: editingId.value } as DeviceModel)
      ElMessage.success('更新成功')
    } else {
      await store.addDeviceModel(formData as Omit<DeviceModel, 'id'>)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
  } catch {
    // validation failed
  }
}

async function handleDelete(device: DeviceModel) {
  try {
    await ElMessageBox.confirm(`确定删除 ${device.brand} ${device.model} 吗？`, '提示', { type: 'warning' })
    await store.deleteDeviceModel(device.id!)
    ElMessage.success('删除成功')
  } catch {
    // cancelled
  }
}
</script>

<style scoped lang="scss">
.brand-distribution {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
  padding: 16px 0;

  .brand-item {
    padding: 12px;
    background: #f5f7fa;
    border-radius: 8px;

    .brand-name {
      font-weight: 500;
      margin-bottom: 8px;
    }

    .brand-count {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
    }
  }
}
</style>
