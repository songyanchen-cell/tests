<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">数据导入导出</div>
    </div>

    <el-row :gutter="16">
      <el-col :xs="24" :md="12">
        <el-card header="数据统计">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="版本数量">{{ store.versions.length }}</el-descriptions-item>
            <el-descriptions-item label="崩溃簇数量">{{ store.crashClusters.length }}</el-descriptions-item>
            <el-descriptions-item label="机型数量">{{ store.deviceModels.length }}</el-descriptions-item>
            <el-descriptions-item label="客服反馈数量">{{ store.supportFeedbacks.length }}</el-descriptions-item>
            <el-descriptions-item label="复现步骤数量">{{ store.reproductionSteps.length }}</el-descriptions-item>
            <el-descriptions-item label="修复候选数量">{{ store.fixCandidates.length }}</el-descriptions-item>
            <el-descriptions-item label="稳定分记录">{{ store.stabilityScores.length }}</el-descriptions-item>
            <el-descriptions-item label="复盘记录">{{ store.postmortemNotes.length }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card header="数据操作">
          <div class="operation-section">
            <h4>导出数据</h4>
            <p style="color: #909399; margin-bottom: 12px; font-size: 14px;">
              将所有数据导出为 JSON 文件，用于备份或迁移
            </p>
            <el-button type="primary" @click="handleExportJson" :loading="exporting">
              <el-icon><Download /></el-icon>
              导出 JSON
            </el-button>
          </div>

          <el-divider />

          <div class="operation-section">
            <h4>导入数据</h4>
            <p style="color: #909399; margin-bottom: 12px; font-size: 14px;">
              从 JSON 文件导入数据，将追加到现有数据中
            </p>
            <el-upload
              ref="uploadRef"
              :auto-upload="false"
              :limit="1"
              accept=".json"
              :on-change="handleFileChange"
            >
              <el-button type="primary">
                <el-icon><Upload /></el-icon>
                选择 JSON 文件
              </el-button>
            </el-upload>
            <div v-if="selectedFile" style="margin-top: 12px;">
              <el-tag>{{ selectedFile.name }}</el-tag>
              <el-button type="success" size="small" @click="handleImportJson" style="margin-left: 8px;">
                确认导入
              </el-button>
            </div>
          </div>

          <el-divider />

          <div class="operation-section">
            <h4>重置数据</h4>
            <p style="color: #F56C6C; margin-bottom: 12px; font-size: 14px;">
              警告：此操作将清除所有数据并重新加载初始种子数据
            </p>
            <el-button type="danger" @click="handleResetData">
              <el-icon><RefreshRight /></el-icon>
              重置所有数据
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 16px;" header="数据预览">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="版本" name="versions">
          <el-table :data="store.versions" stripe size="small" max-height="300">
            <el-table-column prop="version" label="版本" width="100" />
            <el-table-column prop="platform" label="平台" width="80" />
            <el-table-column prop="releaseDate" label="发布日期" width="120" />
            <el-table-column prop="buildNumber" label="构建号" width="100" />
            <el-table-column prop="note" label="备注" show-overflow-tooltip />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="崩溃簇" name="clusters">
          <el-table :data="store.crashClusters" stripe size="small" max-height="300">
            <el-table-column prop="signature" label="签名" width="200" show-overflow-tooltip />
            <el-table-column prop="count" label="次数" width="80" />
            <el-table-column prop="severity" label="严重性" width="80" />
            <el-table-column prop="stackSummary" label="摘要" show-overflow-tooltip />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="机型" name="devices">
          <el-table :data="store.deviceModels" stripe size="small" max-height="300">
            <el-table-column prop="brand" label="品牌" width="100" />
            <el-table-column prop="model" label="型号" width="120" />
            <el-table-column prop="os" label="系统" width="80" />
            <el-table-column prop="marketShare" label="市占率%" width="100" />
            <el-table-column prop="crashCount" label="崩溃次数" width="100" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="修复候选" name="fixes">
          <el-table :data="store.fixCandidates" stripe size="small" max-height="300">
            <el-table-column prop="title" label="标题" width="200" show-overflow-tooltip />
            <el-table-column prop="owner" label="负责人" width="100" />
            <el-table-column prop="priority" label="优先级" width="80" />
            <el-table-column prop="status" label="状态" width="100" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadFile } from 'element-plus'
import { Download, Upload, RefreshRight } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { downloadJson } from '@/utils/calculations'

const store = useAppStore()
const activeTab = ref('versions')
const exporting = ref(false)
const selectedFile = ref<UploadFile | null>(null)
const uploadRef = ref()

async function handleExportJson() {
  exporting.value = true
  try {
    const data = await store.exportData()
    const filename = `stability-cockpit-${new Date().toISOString().split('T')[0]}.json`
    downloadJson(data, filename)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

function handleFileChange(file: UploadFile) {
  selectedFile.value = file
}

async function handleImportJson() {
  if (!selectedFile.value?.raw) {
    ElMessage.warning('请选择文件')
    return
  }

  try {
    const text = await (selectedFile.value.raw as File).text()
    const data = JSON.parse(text)
    await store.importData(data)
    ElMessage.success('导入成功')
    selectedFile.value = null
    uploadRef.value?.clearFiles()
  } catch (error) {
    ElMessage.error('导入失败：文件格式错误或数据不完整')
  }
}

async function handleResetData() {
  try {
    await ElMessageBox.confirm(
      '确定要重置所有数据吗？此操作不可恢复，所有当前数据将被清除。',
      '警告',
      {
        confirmButtonText: '确定重置',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await store.resetData()
    ElMessage.success('数据已重置为初始状态')
  } catch {
    // cancelled
  }
}
</script>

<style scoped lang="scss">
.operation-section {
  padding: 12px 0;

  h4 {
    margin: 0 0 8px 0;
    font-size: 16px;
    font-weight: 500;
  }
}
</style>
