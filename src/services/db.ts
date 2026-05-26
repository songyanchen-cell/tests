import { openDB, DBSchema, IDBPDatabase } from 'idb'
import type {
  AppVersion,
  CrashCluster,
  DeviceModel,
  SupportFeedback,
  ReproductionStep,
  FixCandidate,
  StabilityScore,
  PostmortemNote
} from '@/types'

interface StabilityCockpitDB extends DBSchema {
  appVersions: {
    key: number
    value: AppVersion
    indexes: { 'by-version': string }
  }
  crashClusters: {
    key: number
    value: CrashCluster
    indexes: { 'by-signature': string; 'by-version': number }
  }
  deviceModels: {
    key: number
    value: DeviceModel
    indexes: { 'by-brand': string }
  }
  supportFeedbacks: {
    key: number
    value: SupportFeedback
    indexes: { 'by-ticket': string; 'by-version': number }
  }
  reproductionSteps: {
    key: number
    value: ReproductionStep
    indexes: { 'by-cluster': number }
  }
  fixCandidates: {
    key: number
    value: FixCandidate
    indexes: { 'by-cluster': number; 'by-status': string }
  }
  stabilityScores: {
    key: number
    value: StabilityScore
    indexes: { 'by-version': number }
  }
  postmortemNotes: {
    key: number
    value: PostmortemNote
    indexes: { 'by-version': number }
  }
}

const DB_NAME = 'stability-cockpit'
const DB_VERSION = 1

let dbInstance: IDBPDatabase<StabilityCockpitDB> | null = null

export async function initDB(): Promise<IDBPDatabase<StabilityCockpitDB>> {
  if (dbInstance) return dbInstance

  dbInstance = await openDB<StabilityCockpitDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const versionStore = db.createObjectStore('appVersions', { keyPath: 'id', autoIncrement: true })
      versionStore.createIndex('by-version', 'version')

      const crashStore = db.createObjectStore('crashClusters', { keyPath: 'id', autoIncrement: true })
      crashStore.createIndex('by-signature', 'signature')
      crashStore.createIndex('by-version', 'versionId')

      const deviceStore = db.createObjectStore('deviceModels', { keyPath: 'id', autoIncrement: true })
      deviceStore.createIndex('by-brand', 'brand')

      const feedbackStore = db.createObjectStore('supportFeedbacks', { keyPath: 'id', autoIncrement: true })
      feedbackStore.createIndex('by-ticket', 'ticketNo')
      feedbackStore.createIndex('by-version', 'appVersionId')

      const reproStore = db.createObjectStore('reproductionSteps', { keyPath: 'id', autoIncrement: true })
      reproStore.createIndex('by-cluster', 'clusterId')

      const fixStore = db.createObjectStore('fixCandidates', { keyPath: 'id', autoIncrement: true })
      fixStore.createIndex('by-cluster', 'clusterId')
      fixStore.createIndex('by-status', 'status')

      const scoreStore = db.createObjectStore('stabilityScores', { keyPath: 'id', autoIncrement: true })
      scoreStore.createIndex('by-version', 'versionId')

      const postmortemStore = db.createObjectStore('postmortemNotes', { keyPath: 'id', autoIncrement: true })
      postmortemStore.createIndex('by-version', 'versionId')
    }
  })

  return dbInstance
}

export async function getDB(): Promise<IDBPDatabase<StabilityCockpitDB>> {
  if (!dbInstance) {
    return initDB()
  }
  return dbInstance
}

export const dbService = {
  async getAllVersions(): Promise<AppVersion[]> {
    const db = await getDB()
    return db.getAll('appVersions')
  },

  async getVersion(id: number): Promise<AppVersion | undefined> {
    const db = await getDB()
    return db.get('appVersions', id)
  },

  async addVersion(version: Omit<AppVersion, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('appVersions', version as AppVersion)
  },

  async updateVersion(version: AppVersion): Promise<void> {
    const db = await getDB()
    await db.put('appVersions', version)
  },

  async deleteVersion(id: number): Promise<void> {
    const db = await getDB()
    await db.delete('appVersions', id)
  },

  async getAllCrashClusters(): Promise<CrashCluster[]> {
    const db = await getDB()
    return db.getAll('crashClusters')
  },

  async getCrashClustersByVersion(versionId: number): Promise<CrashCluster[]> {
    const db = await getDB()
    return db.getAllFromIndex('crashClusters', 'by-version', versionId)
  },

  async getCrashCluster(id: number): Promise<CrashCluster | undefined> {
    const db = await getDB()
    return db.get('crashClusters', id)
  },

  async addCrashCluster(cluster: Omit<CrashCluster, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('crashClusters', cluster as CrashCluster)
  },

  async updateCrashCluster(cluster: CrashCluster): Promise<void> {
    const db = await getDB()
    await db.put('crashClusters', cluster)
  },

  async deleteCrashCluster(id: number): Promise<void> {
    const db = await getDB()
    await db.delete('crashClusters', id)
  },

  async getAllDeviceModels(): Promise<DeviceModel[]> {
    const db = await getDB()
    return db.getAll('deviceModels')
  },

  async getDeviceModel(id: number): Promise<DeviceModel | undefined> {
    const db = await getDB()
    return db.get('deviceModels', id)
  },

  async addDeviceModel(model: Omit<DeviceModel, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('deviceModels', model as DeviceModel)
  },

  async updateDeviceModel(model: DeviceModel): Promise<void> {
    const db = await getDB()
    await db.put('deviceModels', model)
  },

  async deleteDeviceModel(id: number): Promise<void> {
    const db = await getDB()
    await db.delete('deviceModels', id)
  },

  async getAllFeedbacks(): Promise<SupportFeedback[]> {
    const db = await getDB()
    return db.getAll('supportFeedbacks')
  },

  async getFeedbacksByVersion(versionId: number): Promise<SupportFeedback[]> {
    const db = await getDB()
    return db.getAllFromIndex('supportFeedbacks', 'by-version', versionId)
  },

  async getFeedback(id: number): Promise<SupportFeedback | undefined> {
    const db = await getDB()
    return db.get('supportFeedbacks', id)
  },

  async addFeedback(feedback: Omit<SupportFeedback, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('supportFeedbacks', feedback as SupportFeedback)
  },

  async updateFeedback(feedback: SupportFeedback): Promise<void> {
    const db = await getDB()
    await db.put('supportFeedbacks', feedback)
  },

  async deleteFeedback(id: number): Promise<void> {
    const db = await getDB()
    await db.delete('supportFeedbacks', id)
  },

  async getReproductionStepsByCluster(clusterId: number): Promise<ReproductionStep[]> {
    const db = await getDB()
    return db.getAllFromIndex('reproductionSteps', 'by-cluster', clusterId)
  },

  async addReproductionStep(step: Omit<ReproductionStep, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('reproductionSteps', step as ReproductionStep)
  },

  async updateReproductionStep(step: ReproductionStep): Promise<void> {
    const db = await getDB()
    await db.put('reproductionSteps', step)
  },

  async deleteReproductionStep(id: number): Promise<void> {
    const db = await getDB()
    await db.delete('reproductionSteps', id)
  },

  async deleteReproductionStepsByCluster(clusterId: number): Promise<void> {
    const db = await getDB()
    const steps = await db.getAllFromIndex('reproductionSteps', 'by-cluster', clusterId)
    for (const step of steps) {
      if (step.id) await db.delete('reproductionSteps', step.id)
    }
  },

  async getAllFixCandidates(): Promise<FixCandidate[]> {
    const db = await getDB()
    return db.getAll('fixCandidates')
  },

  async getFixCandidatesByCluster(clusterId: number): Promise<FixCandidate[]> {
    const db = await getDB()
    return db.getAllFromIndex('fixCandidates', 'by-cluster', clusterId)
  },

  async getFixCandidate(id: number): Promise<FixCandidate | undefined> {
    const db = await getDB()
    return db.get('fixCandidates', id)
  },

  async addFixCandidate(candidate: Omit<FixCandidate, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('fixCandidates', candidate as FixCandidate)
  },

  async updateFixCandidate(candidate: FixCandidate): Promise<void> {
    const db = await getDB()
    await db.put('fixCandidates', candidate)
  },

  async deleteFixCandidate(id: number): Promise<void> {
    const db = await getDB()
    await db.delete('fixCandidates', id)
  },

  async getStabilityScoresByVersion(versionId: number): Promise<StabilityScore[]> {
    const db = await getDB()
    return db.getAllFromIndex('stabilityScores', 'by-version', versionId)
  },

  async getLatestStabilityScore(versionId: number): Promise<StabilityScore | undefined> {
    const scores = await this.getStabilityScoresByVersion(versionId)
    if (scores.length === 0) return undefined
    return scores.sort((a, b) => new Date(b.calculatedAt).getTime() - new Date(a.calculatedAt).getTime())[0]
  },

  async addStabilityScore(score: Omit<StabilityScore, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('stabilityScores', score as StabilityScore)
  },

  async getPostmortemByVersion(versionId: number): Promise<PostmortemNote | undefined> {
    const db = await getDB()
    const notes = await db.getAllFromIndex('postmortemNotes', 'by-version', versionId)
    return notes[0]
  },

  async addPostmortem(note: Omit<PostmortemNote, 'id'>): Promise<number> {
    const db = await getDB()
    return db.add('postmortemNotes', note as PostmortemNote)
  },

  async updatePostmortem(note: PostmortemNote): Promise<void> {
    const db = await getDB()
    await db.put('postmortemNotes', note)
  },

  async clearAllData(): Promise<void> {
    const db = await getDB()
    await db.clear('appVersions')
    await db.clear('crashClusters')
    await db.clear('deviceModels')
    await db.clear('supportFeedbacks')
    await db.clear('reproductionSteps')
    await db.clear('fixCandidates')
    await db.clear('stabilityScores')
    await db.clear('postmortemNotes')
  },

  async importData(data: {
    appVersions?: AppVersion[]
    crashClusters?: CrashCluster[]
    deviceModels?: DeviceModel[]
    supportFeedbacks?: SupportFeedback[]
    reproductionSteps?: ReproductionStep[]
    fixCandidates?: FixCandidate[]
    stabilityScores?: StabilityScore[]
    postmortemNotes?: PostmortemNote[]
  }): Promise<void> {
    const db = await getDB()
    const tx = db.transaction([
      'appVersions', 'crashClusters', 'deviceModels',
      'supportFeedbacks', 'reproductionSteps', 'fixCandidates',
      'stabilityScores', 'postmortemNotes'
    ], 'readwrite')

    if (data.appVersions) {
      for (const v of data.appVersions) {
        const { id, ...rest } = v
        await tx.objectStore('appVersions').add(rest as AppVersion)
      }
    }
    if (data.crashClusters) {
      for (const c of data.crashClusters) {
        const { id, ...rest } = c
        await tx.objectStore('crashClusters').add(rest as CrashCluster)
      }
    }
    if (data.deviceModels) {
      for (const d of data.deviceModels) {
        const { id, ...rest } = d
        await tx.objectStore('deviceModels').add(rest as DeviceModel)
      }
    }
    if (data.supportFeedbacks) {
      for (const f of data.supportFeedbacks) {
        const { id, ...rest } = f
        await tx.objectStore('supportFeedbacks').add(rest as SupportFeedback)
      }
    }
    if (data.reproductionSteps) {
      for (const r of data.reproductionSteps) {
        const { id, ...rest } = r
        await tx.objectStore('reproductionSteps').add(rest as ReproductionStep)
      }
    }
    if (data.fixCandidates) {
      for (const f of data.fixCandidates) {
        const { id, ...rest } = f
        await tx.objectStore('fixCandidates').add(rest as FixCandidate)
      }
    }
    if (data.stabilityScores) {
      for (const s of data.stabilityScores) {
        const { id, ...rest } = s
        await tx.objectStore('stabilityScores').add(rest as StabilityScore)
      }
    }
    if (data.postmortemNotes) {
      for (const p of data.postmortemNotes) {
        const { id, ...rest } = p
        await tx.objectStore('postmortemNotes').add(rest as PostmortemNote)
      }
    }

    await tx.done
  }
}
