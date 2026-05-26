<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">版本稳定分总览</div>
      <div class="action-bar">
        <el-select v-model="selectedVersionId" placeholder="选择版本" @change="onVersionChange">
          <el-option
            v-for="v in store.sortedVersions"
            :key="v.id"
            :label="`${v.version} (${v.platform})`"
            :value="v.id"
          />
        </el-select>
      </div>
    </div>

    <div v-if="summary" class="dashboard-content">
      <el-row :gutter="16" class="card-grid">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card" :style="{ background: getScoreGradient(summary.stabilityLevel) }">
            <div class="stat-label">稳定分</div>
            <div class="stat-value">{{ summary.score.score }}</div>
            <div class="stat-desc">{{ getStabilityLabel(summary.stabilityLevel) }}</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card info">
            <div class="stat-label">崩溃簇数量</div>
            <div class="stat-value">{{ summary.crashClusterCount }}</div>
            <div class="stat-desc">涉及 {{ summary.totalCrashCount }} 次崩溃</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card warning">
            <div class="stat-label">受影响机型</div>
            <div class="stat-value">{{ summary.affectedDeviceCount }}</div>
            <div class="stat-desc">占总机型 {{ getDeviceRatio(summary) }}%</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card success">
            <div class="stat-label">待处理反馈</div>
            <div class="stat-value">{{ summary.openFeedbackCount }}</div>
            <div class="stat-desc">修复候选 {{ summary.fixCandidateCount }} 个</div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="16" class="card-grid">
        <el-col :span="24">
          <el-card header="版本信息">
            <el-descriptions :column="3" border>
              <el-descriptions-item label="版本号">{{ summary.version.version }}</el-descriptions-item>
              <el-descriptions-item label="平台">{{ summary.version.platform }}</el-descriptions-item>
              <el-descriptions-item label="发布日期">{{ summary.version.releaseDate }}</el-descriptions-item>
              <el-descriptions-item label="构建号">{{ summary.version.buildNumber || '-' }}</el-descriptions-item>
              <el-descriptions-item label="备注">{{ summary.version.note || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="16" class="card-grid">
        <el-col :xs="24" :md="12">
          <el-card header="评分详情">
            <div v-if="summary.score.breakdown" class="breakdown-chart">
              <el-progress
                :percentage="summary.score.breakdown.crashWeight * 2"
                :stroke-width="20"
                color="#F56C6C"
              >
                <span>崩溃影响 - {{ summary.score.breakdown.crashWeight }}分</span>
              </el-progress>
              <el-progress
                :percentage="summary.score.breakdown.deviceWeight * 2"
                :stroke-width="20"
                color="#E6A23C"
              >
                <span>机型影响 - {{ summary.score.breakdown.deviceWeight }}分</span>
              </el-progress>
              <el-progress
                :percentage="summary.score.breakdown.feedbackWeight * 2"
                :stroke-width="20"
                color="#409EFF"
              >
                <span>反馈影响 - {{ summary.score.breakdown.feedbackWeight }}分</span>
              </el-progress>
            </div>
            <el-empty v-else description="暂无评分明细" />
          </el-card>
        </el-col>
        <el-col :xs="24" :md="12">
          <el-card header="核心指标">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="崩溃率">{{ (summary.score.crashRate * 100).toFixed(2) }}%</el-descriptions-item>
              <el-descriptions-item label="受影响机型占比">{{ (summary.score.affectedDeviceRatio * 100).toFixed(1) }}%</el-descriptions-item>
              <el-descriptions-item label="客服反馈数">{{ summary.score.feedbackCount }}</el-descriptions-item>
              <el-descriptions-item label="已确认修复">{{ summary.confirmedFixCount }} 个</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="24">
          <el-card header="所有版本概览">
            <el-table :data="allSummaries" stripe>
              <el-table-column prop="version.version" label="版本" width="120" />
              <el-table-column prop="version.platform" label="平台" width="80" />
              <el-table-column prop="score.score" label="稳定分" width="100">
                <template #default="{ row }">
                  <el-tag :type="getScoreTagType(row.stabilityLevel)">{{ row.score.score }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="crashClusterCount" label="崩溃簇" width="100" />
              <el-table-column prop="totalCrashCount" label="总崩溃" width="100" />
              <el-table-column prop="affectedDeviceCount" label="受影响机型" width="120" />
              <el-table-column prop="openFeedbackCount" label="待处理反馈" width="120" />
              <el-table-column label="复盘状态">
                <template #default="{ row }">
                  <el-tag v-if="hasPostmortem(row.version.id!)" type="success">已复盘</el-tag>
                  <el-tag v-else type="info">未复盘</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-empty v-else description="请选择版本查看详情" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import type { VersionStabilitySummary, StabilityLevel } from '@/types'
import { getStabilityLabel, getStabilityColor } from '@/utils/calculations'

const store = useAppStore()
const selectedVersionId = ref<number | null>(null)

const summary = computed(() => {
  if (!selectedVersionId.value) return null
  return store.getVersionStabilitySummary(selectedVersionId.value)
})

const allSummaries = computed(() => store.getAllVersionSummaries())

onMounted(() => {
  if (store.latestVersion && !selectedVersionId.value) {
    selectedVersionId.value = store.latestVersion.id!
  }
})

function onVersionChange(id: number) {
  selectedVersionId.value = id
}

function getDeviceRatio(summary: VersionStabilitySummary): string {
  if (!summary) return '0'
  return ((summary.affectedDeviceCount / store.deviceModels.length) * 100).toFixed(1)
}

function getScoreGradient(level: StabilityLevel): string {
  const gradients: Record<StabilityLevel, string> = {
    excellent: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    good: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fair: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    poor: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    critical: 'linear-gradient(135deg, #ff0844 0%, #ffb199 100%)'
  }
  return gradients[level]
}

function getScoreTagType(level: StabilityLevel): string {
  const types: Record<StabilityLevel, string> = {
    excellent: 'success',
    good: 'success',
    fair: 'warning',
    poor: 'danger',
    critical: 'danger'
  }
  return types[level]
}

function hasPostmortem(versionId: number): boolean {
  return store.postmortemNotes.some(p => p.versionId === versionId)
}
</script>

<style scoped lang="scss">
.dashboard-content {
  .breakdown-chart {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 0 20px;
  }
}
</style>
