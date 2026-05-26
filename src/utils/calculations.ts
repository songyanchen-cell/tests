import type { StabilityLevel } from '@/types'

export interface StabilityScoreResult {
  score: number
  breakdown: {
    crashWeight: number
    deviceWeight: number
    feedbackWeight: number
  }
}

export function calculateStabilityScore(
  crashRate: number,
  affectedDeviceRatio: number,
  feedbackCount: number
): StabilityScoreResult {
  const crashWeight = Math.min(50, crashRate * 100 * 2)
  const deviceWeight = Math.min(35, affectedDeviceRatio * 100 * 0.8)
  const feedbackWeight = Math.min(15, feedbackCount * 3)

  const totalScore = Math.max(0, Math.min(100, 100 - crashWeight - deviceWeight - feedbackWeight))

  return {
    score: Math.round(totalScore * 10) / 10,
    breakdown: {
      crashWeight: Math.round(crashWeight * 10) / 10,
      deviceWeight: Math.round(deviceWeight * 10) / 10,
      feedbackWeight: Math.round(feedbackWeight * 10) / 10
    }
  }
}

export function getStabilityLevel(score: number): StabilityLevel {
  if (score >= 90) return 'excellent'
  if (score >= 80) return 'good'
  if (score >= 60) return 'fair'
  if (score >= 40) return 'poor'
  return 'critical'
}

export function getStabilityColor(level: StabilityLevel): string {
  const colors: Record<StabilityLevel, string> = {
    excellent: '#67C23A',
    good: '#85CE61',
    fair: '#E6A23C',
    poor: '#F56C6C',
    critical: '#909399'
  }
  return colors[level]
}

export function getStabilityLabel(level: StabilityLevel): string {
  const labels: Record<StabilityLevel, string> = {
    excellent: '优秀',
    good: '良好',
    fair: '一般',
    poor: '较差',
    critical: '危险'
  }
  return labels[level]
}

export function calculateDeviceImpactScore(
  marketShare: number,
  crashCount: number,
  affectedVersionCount: number,
  totalVersionCount: number
): number {
  const marketFactor = marketShare * 0.5
  const crashFactor = (crashCount / 1000) * 30
  const versionFactor = (affectedVersionCount / totalVersionCount) * 20

  return Math.round((marketFactor + crashFactor + versionFactor) * 10) / 10
}

export function mergeCrashClusters(clusters: { signature: string; count: number }[]): Map<string, number> {
  const merged = new Map<string, number>()

  for (const cluster of clusters) {
    const normalizedSignature = normalizeSignature(cluster.signature)
    const existing = merged.get(normalizedSignature) || 0
    merged.set(normalizedSignature, existing + cluster.count)
  }

  return merged
}

function normalizeSignature(signature: string): string {
  return signature
    .replace(/\d+\.\d+\.\d+/g, 'X.X.X')
    .replace(/0x[0-9a-f]+/gi, '0xXXXX')
    .replace(/\s+/g, ' ')
    .trim()
    .split('\n')[0]
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  if (days < 365) return `${Math.floor(days / 30)}月前`
  return `${Math.floor(days / 365)}年前`
}

export function getSeverityPriority(severity: 'critical' | 'high' | 'medium' | 'low'): number {
  const priorities: Record<string, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3
  }
  return priorities[severity] ?? 4
}

export function getPriorityClass(priority: 'P0' | 'P1' | 'P2' | 'P3'): string {
  const classes: Record<string, string> = {
    P0: 'danger',
    P1: 'warning',
    P2: 'info',
    P3: ''
  }
  return classes[priority] || ''
}

export function getStatusType(status: string): string {
  const types: Record<string, string> = {
    open: 'info',
    processing: 'warning',
    resolved: 'success',
    closed: 'info',
    pending: 'info',
    investigating: 'warning',
    confirmed: 'success',
    fixing: 'warning',
    fixed: 'success',
    wontfix: 'info',
    duplicate: 'info',
    in_progress: 'warning',
    completed: 'success',
    overdue: 'danger'
  }
  return types[status] || 'info'
}

export function exportToJson(data: unknown): string {
  return JSON.stringify(data, null, 2)
}

export function downloadJson(data: unknown, filename: string): void {
  const json = exportToJson(data)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
