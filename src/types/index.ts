export interface AppVersion {
  id?: number
  version: string
  releaseDate: string
  platform: 'Android' | 'iOS'
  buildNumber?: string
  note?: string
}

export interface CrashCluster {
  id?: number
  signature: string
  count: number
  firstOccurrence: string
  lastOccurrence: string
  versionId: number
  deviceModelIds: number[]
  stackSummary: string
  isNative: boolean
  severity: 'critical' | 'high' | 'medium' | 'low'
}

export interface DeviceModel {
  id?: number
  brand: string
  model: string
  os: string
  osVersion: string
  marketShare: number
  crashCount: number
  resolution?: string
  chip?: string
}

export interface SupportFeedback {
  id?: number
  ticketNo: string
  summary: string
  description?: string
  crashClusterId?: number
  deviceModelId?: number
  appVersionId: number
  customerId?: string
  createTime: string
  status: 'open' | 'processing' | 'resolved' | 'closed'
  source: 'phone' | 'app' | 'web' | 'wechat'
}

export interface ReproductionStep {
  id?: number
  clusterId: number
  stepOrder: number
  description: string
  screenshot?: string
  expectedResult?: string
  actualResult?: string
}

export interface FixCandidate {
  id?: number
  clusterId: number
  title: string
  description?: string
  owner: string
  status: 'pending' | 'investigating' | 'confirmed' | 'fixing' | 'fixed' | 'wontfix' | 'duplicate'
  priority: 'P0' | 'P1' | 'P2' | 'P3'
  dueDate?: string
  fixVersion?: string
  hasReproductionPath: boolean
  createdAt: string
  updatedAt: string
}

export interface StabilityScore {
  id?: number
  versionId: number
  score: number
  crashRate: number
  affectedDeviceRatio: number
  feedbackCount: number
  calculatedAt: string
  breakdown?: {
    crashWeight: number
    deviceWeight: number
    feedbackWeight: number
  }
}

export interface PostmortemNote {
  id?: number
  versionId: number
  conclusion: string
  rootCause?: string
  impact?: string
  actions: PostmortemAction[]
  participants: string[]
  meetingDate?: string
  createdAt: string
  updatedAt: string
}

export interface PostmortemAction {
  id: string
  description: string
  owner: string
  dueDate?: string
  status: 'open' | 'in_progress' | 'completed' | 'overdue'
}

export type StabilityLevel = 'excellent' | 'good' | 'fair' | 'poor' | 'critical'

export interface VersionStabilitySummary {
  version: AppVersion
  score: StabilityScore
  stabilityLevel: StabilityLevel
  crashClusterCount: number
  totalCrashCount: number
  affectedDeviceCount: number
  openFeedbackCount: number
  fixCandidateCount: number
  confirmedFixCount: number
}

export interface CrashClusterDetail extends CrashCluster {
  deviceModels: DeviceModel[]
  fixCandidates: FixCandidate[]
  reproductionSteps: ReproductionStep[]
  relatedFeedbacks: SupportFeedback[]
}

export interface DeviceImpactDetail extends DeviceModel {
  crashClusters: CrashCluster[]
  totalCrashes: number
  crashRate: number
  impactScore: number
}

export interface ExportData {
  version: string
  exportDate: string
  appVersions: AppVersion[]
  crashClusters: CrashCluster[]
  deviceModels: DeviceModel[]
  supportFeedbacks: SupportFeedback[]
  reproductionSteps: ReproductionStep[]
  fixCandidates: FixCandidate[]
  stabilityScores: StabilityScore[]
  postmortemNotes: PostmortemNote[]
}
