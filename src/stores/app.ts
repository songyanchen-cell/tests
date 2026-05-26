import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AppVersion, CrashCluster, DeviceModel, SupportFeedback, ReproductionStep, FixCandidate, StabilityScore, PostmortemNote, VersionStabilitySummary, CrashClusterDetail, StabilityLevel, DeviceImpactDetail } from '@/types'
import { dbService } from '@/services/db'
import { calculateStabilityScore, getStabilityLevel } from '@/utils/calculations'
import { seedVersions, seedDeviceModels, seedCrashClusters, seedSupportFeedbacks, seedReproductionSteps, seedFixCandidates, seedStabilityScores, seedPostmortemNotes, generateAllSeedData } from '@/data/seed'

export const useAppStore = defineStore('app', () => {
  const versions = ref<AppVersion[]>([])
  const crashClusters = ref<CrashCluster[]>([])
  const deviceModels = ref<DeviceModel[]>([])
  const supportFeedbacks = ref<SupportFeedback[]>([])
  const reproductionSteps = ref<ReproductionStep[]>([])
  const fixCandidates = ref<FixCandidate[]>([])
  const stabilityScores = ref<StabilityScore[]>([])
  const postmortemNotes = ref<PostmortemNote[]>([])

  const isLoading = ref(false)
  const isInitialized = ref(false)

  const sortedVersions = computed(() => {
    return [...versions.value].sort((a, b) =>
      new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
    )
  })

  const latestVersion = computed(() => sortedVersions.value[0])

  async function initialize() {
    if (isInitialized.value) return
    isLoading.value = true
    try {
      await dbService.initDB()
      await loadAllData()
      if (versions.value.length === 0) {
        await loadSeedData()
      }
      isInitialized.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function loadAllData() {
    versions.value = await dbService.getAllVersions()
    crashClusters.value = await dbService.getAllCrashClusters()
    deviceModels.value = await dbService.getAllDeviceModels()
    supportFeedbacks.value = await dbService.getAllFeedbacks()
    fixCandidates.value = await dbService.getAllFixCandidates()
    stabilityScores.value = []
    postmortemNotes.value = []
    for (const v of versions.value) {
      const score = await dbService.getLatestStabilityScore(v.id!)
      if (score) stabilityScores.value.push(score)
      const note = await dbService.getPostmortemByVersion(v.id!)
      if (note) postmortemNotes.value.push(note)
    }
    const reproSteps = await dbService.getAllReproductionSteps()
    reproductionSteps.value = reproSteps
  }

  async function loadSeedData() {
    const seedData = generateAllSeedData()
    for (const v of seedData.appVersions) {
      await dbService.addVersion(v)
    }
    for (const d of seedData.deviceModels) {
      await dbService.addDeviceModel(d)
    }
    for (const c of seedData.crashClusters) {
      await dbService.addCrashCluster(c)
    }
    for (const f of seedData.supportFeedbacks) {
      await dbService.addFeedback(f)
    }
    for (const r of seedData.reproductionSteps) {
      await dbService.addReproductionStep(r)
    }
    for (const f of seedData.fixCandidates) {
      await dbService.addFixCandidate(f)
    }
    for (const s of seedData.stabilityScores) {
      await dbService.addStabilityScore(s)
    }
    for (const p of seedData.postmortemNotes) {
      await dbService.addPostmortem(p)
    }
    await loadAllData()
  }

  async function resetData() {
    isLoading.value = true
    try {
      await dbService.clearAllData()
      versions.value = []
      crashClusters.value = []
      deviceModels.value = []
      supportFeedbacks.value = []
      reproductionSteps.value = []
      fixCandidates.value = []
      stabilityScores.value = []
      postmortemNotes.value = []
      await loadSeedData()
    } finally {
      isLoading.value = false
    }
  }

  async function addVersion(version: Omit<AppVersion, 'id'>) {
    const id = await dbService.addVersion(version)
    const newVersion = { ...version, id }
    versions.value.push(newVersion)
    return newVersion
  }

  async function updateVersion(version: AppVersion) {
    await dbService.updateVersion(version)
    const index = versions.value.findIndex(v => v.id === version.id)
    if (index !== -1) {
      versions.value[index] = version
    }
  }

  async function deleteVersion(id: number) {
    await dbService.deleteVersion(id)
    versions.value = versions.value.filter(v => v.id !== id)
  }

  async function addCrashCluster(cluster: Omit<CrashCluster, 'id'>) {
    const id = await dbService.addCrashCluster(cluster)
    const newCluster = { ...cluster, id }
    crashClusters.value.push(newCluster)
    return newCluster
  }

  async function updateCrashCluster(cluster: CrashCluster) {
    await dbService.updateCrashCluster(cluster)
    const index = crashClusters.value.findIndex(c => c.id === cluster.id)
    if (index !== -1) {
      crashClusters.value[index] = cluster
    }
  }

  async function deleteCrashCluster(id: number) {
    await dbService.deleteCrashCluster(id)
    crashClusters.value = crashClusters.value.filter(c => c.id !== id)
  }

  async function addDeviceModel(model: Omit<DeviceModel, 'id'>) {
    const id = await dbService.addDeviceModel(model)
    const newModel = { ...model, id }
    deviceModels.value.push(newModel)
    return newModel
  }

  async function updateDeviceModel(model: DeviceModel) {
    await dbService.updateDeviceModel(model)
    const index = deviceModels.value.findIndex(d => d.id === model.id)
    if (index !== -1) {
      deviceModels.value[index] = model
    }
  }

  async function deleteDeviceModel(id: number) {
    await dbService.deleteDeviceModel(id)
    deviceModels.value = deviceModels.value.filter(d => d.id !== id)
  }

  async function addFeedback(feedback: Omit<SupportFeedback, 'id'>) {
    const id = await dbService.addFeedback(feedback)
    const newFeedback = { ...feedback, id }
    supportFeedbacks.value.push(newFeedback)
    return newFeedback
  }

  async function updateFeedback(feedback: SupportFeedback) {
    await dbService.updateFeedback(feedback)
    const index = supportFeedbacks.value.findIndex(f => f.id === feedback.id)
    if (index !== -1) {
      supportFeedbacks.value[index] = feedback
    }
  }

  async function deleteFeedback(id: number) {
    await dbService.deleteFeedback(id)
    supportFeedbacks.value = supportFeedbacks.value.filter(f => f.id !== id)
  }

  async function addReproductionStep(step: Omit<ReproductionStep, 'id'>) {
    const id = await dbService.addReproductionStep(step)
    const newStep = { ...step, id }
    reproductionSteps.value.push(newStep)
    return newStep
  }

  async function updateReproductionStep(step: ReproductionStep) {
    await dbService.updateReproductionStep(step)
    const index = reproductionSteps.value.findIndex(r => r.id === step.id)
    if (index !== -1) {
      reproductionSteps.value[index] = step
    }
  }

  async function deleteReproductionStep(id: number) {
    await dbService.deleteReproductionStep(id)
    reproductionSteps.value = reproductionSteps.value.filter(r => r.id !== id)
  }

  async function addFixCandidate(candidate: Omit<FixCandidate, 'id'>) {
    const id = await dbService.addFixCandidate(candidate)
    const newCandidate = { ...candidate, id }
    fixCandidates.value.push(newCandidate)
    return newCandidate
  }

  async function updateFixCandidate(candidate: FixCandidate) {
    if (candidate.status === 'confirmed' && !candidate.hasReproductionPath) {
      throw new Error('未关联复现路径的修复候选不能标记为已确认')
    }
    await dbService.updateFixCandidate(candidate)
    const index = fixCandidates.value.findIndex(f => f.id === candidate.id)
    if (index !== -1) {
      fixCandidates.value[index] = candidate
    }
  }

  async function deleteFixCandidate(id: number) {
    await dbService.deleteFixCandidate(id)
    fixCandidates.value = fixCandidates.value.filter(f => f.id !== id)
  }

  async function addPostmortem(note: Omit<PostmortemNote, 'id'>) {
    const id = await dbService.addPostmortem(note)
    const newNote = { ...note, id }
    postmortemNotes.value.push(newNote)
    return newNote
  }

  async function updatePostmortem(note: PostmortemNote) {
    await dbService.updatePostmortem(note)
    const index = postmortemNotes.value.findIndex(p => p.id === note.id)
    if (index !== -1) {
      postmortemNotes.value[index] = note
    }
  }

  function getVersionById(id: number) {
    return versions.value.find(v => v.id === id)
  }

  function getCrashClustersByVersion(versionId: number) {
    return crashClusters.value.filter(c => c.versionId === versionId)
  }

  function getCrashClusterDetail(clusterId: number): CrashClusterDetail | undefined {
    const cluster = crashClusters.value.find(c => c.id === clusterId)
    if (!cluster) return undefined
    const deviceModelsList = deviceModels.value.filter(d => cluster.deviceModelIds.includes(d.id!))
    const fixCandidateList = fixCandidates.value.filter(f => f.clusterId === clusterId)
    const reproSteps = reproductionSteps.value
      .filter(r => r.clusterId === clusterId)
      .sort((a, b) => a.stepOrder - b.stepOrder)
    const relatedFeedback = supportFeedbacks.value.filter(f => f.crashClusterId === clusterId)
    return {
      ...cluster,
      deviceModels: deviceModelsList,
      fixCandidates: fixCandidateList,
      reproductionSteps: reproSteps,
      relatedFeedbacks: relatedFeedback
    }
  }

  function getDeviceImpactDetails(): DeviceImpactDetail[] {
    return deviceModels.value.map(d => {
      const crashes = crashClusters.value.filter(c => c.deviceModelIds.includes(d.id!))
      const totalCrashes = crashes.reduce((sum, c) => sum + c.count, 0)
      const totalDevices = deviceModels.value.length
      const affectedVersions = new Set(crashes.map(c => c.versionId))
      const crashRate = d.crashCount / 10000
      const impactScore = (d.marketShare * 0.5 + crashRate * 100 * 0.3 + (affectedVersions.size / versions.value.length) * 0.2) * 10
      return {
        ...d,
        crashClusters: crashes,
        totalCrashes,
        crashRate,
        impactScore: Math.round(impactScore * 10) / 10
      }
    }).sort((a, b) => b.impactScore - a.impactScore)
  }

  function getVersionStabilitySummary(versionId: number): VersionStabilitySummary | undefined {
    const version = getVersionById(versionId)
    if (!version) return undefined
    const clusters = getCrashClustersByVersion(versionId)
    const score = stabilityScores.value.find(s => s.versionId === versionId)
    const feedbacks = supportFeedbacks.value.filter(f => f.appVersionId === versionId)
    const clusterIds = clusters.map(c => c.id!)
    const fixes = fixCandidates.value.filter(f => clusterIds.includes(f.clusterId))
    const confirmedFixes = fixes.filter(f => f.status === 'confirmed' || f.status === 'fixed')
    const affectedDeviceIds = new Set<number>()
    clusters.forEach(c => c.deviceModelIds.forEach(id => affectedDeviceIds.add(id)))
    const level: StabilityLevel = score ? getStabilityLevel(score.score) : 'unknown'
    return {
      version,
      score: score || { versionId, score: 0, crashRate: 0, affectedDeviceRatio: 0, feedbackCount: 0, calculatedAt: '' },
      stabilityLevel: level,
      crashClusterCount: clusters.length,
      totalCrashCount: clusters.reduce((sum, c) => sum + c.count, 0),
      affectedDeviceCount: affectedDeviceIds.size,
      openFeedbackCount: feedbacks.filter(f => f.status === 'open' || f.status === 'processing').length,
      fixCandidateCount: fixes.length,
      confirmedFixCount: confirmedFixes.length
    }
  }

  function getAllVersionSummaries(): VersionStabilitySummary[] {
    return versions.value
      .map(v => getVersionStabilitySummary(v.id!))
      .filter((s): s is VersionStabilitySummary => s !== undefined)
      .sort((a, b) => new Date(b.version.releaseDate).getTime() - new Date(a.version.releaseDate).getTime())
  }

  async function recalculateStabilityScore(versionId: number) {
    const version = getVersionById(versionId)
    if (!version) return
    const clusters = getCrashClustersByVersion(versionId)
    const feedbacks = supportFeedbacks.value.filter(f => f.appVersionId === versionId)
    const totalCrashes = clusters.reduce((sum, c) => sum + c.count, 0)
    const affectedDeviceIds = new Set<number>()
    clusters.forEach(c => c.deviceModelIds.forEach(id => affectedDeviceIds.add(id)))
    const affectedDeviceRatio = affectedDeviceIds.size / deviceModels.value.length
    const crashRate = totalCrashes / 100000
    const result = calculateStabilityScore(crashRate, affectedDeviceRatio, feedbacks.length)
    const newScore: Omit<StabilityScore, 'id'> = {
      versionId,
      score: result.score,
      crashRate,
      affectedDeviceRatio,
      feedbackCount: feedbacks.length,
      calculatedAt: new Date().toISOString(),
      breakdown: result.breakdown
    }
    await dbService.addStabilityScore(newScore)
    stabilityScores.value.push({ ...newScore, id: Date.now() } as StabilityScore)
  }

  async function exportData() {
    const reproSteps = await dbService.getAllReproductionSteps()
    return {
      version: '1.0',
      exportDate: new Date().toISOString(),
      appVersions: versions.value,
      crashClusters: crashClusters.value,
      deviceModels: deviceModels.value,
      supportFeedbacks: supportFeedbacks.value,
      reproductionSteps: reproSteps,
      fixCandidates: fixCandidates.value,
      stabilityScores: stabilityScores.value,
      postmortemNotes: postmortemNotes.value
    }
  }

  async function importData(data: ReturnType<typeof exportData>) {
    await dbService.importData(data)
    await loadAllData()
  }

  async function getAllReproductionSteps(): Promise<ReproductionStep[]> {
    const db = await dbService.getDB()
    return db.getAll('reproductionSteps')
  }

  return {
    versions,
    crashClusters,
    deviceModels,
    supportFeedbacks,
    reproductionSteps,
    fixCandidates,
    stabilityScores,
    postmortemNotes,
    isLoading,
    isInitialized,
    sortedVersions,
    latestVersion,
    initialize,
    loadAllData,
    loadSeedData,
    resetData,
    addVersion,
    updateVersion,
    deleteVersion,
    addCrashCluster,
    updateCrashCluster,
    deleteCrashCluster,
    addDeviceModel,
    updateDeviceModel,
    deleteDeviceModel,
    addFeedback,
    updateFeedback,
    deleteFeedback,
    addReproductionStep,
    updateReproductionStep,
    deleteReproductionStep,
    addFixCandidate,
    updateFixCandidate,
    deleteFixCandidate,
    addPostmortem,
    updatePostmortem,
    getVersionById,
    getCrashClustersByVersion,
    getCrashClusterDetail,
    getDeviceImpactDetails,
    getVersionStabilitySummary,
    getAllVersionSummaries,
    recalculateStabilityScore,
    exportData,
    importData,
    getAllReproductionSteps
  }
})
