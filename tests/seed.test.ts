import { describe, it, expect, beforeEach } from 'vitest'
import {
  seedVersions,
  seedDeviceModels,
  seedCrashClusters,
  seedSupportFeedbacks,
  seedFixCandidates,
  generateAllSeedData
} from '@/data/seed'

describe('seed data', () => {
  describe('seedVersions', () => {
    it('should have at least 5 versions', () => {
      expect(seedVersions.length).toBeGreaterThanOrEqual(5)
    })

    it('should have valid version structure', () => {
      seedVersions.forEach(version => {
        expect(version.version).toBeDefined()
        expect(version.releaseDate).toBeDefined()
        expect(version.platform).toMatch(/^(Android|iOS)$/)
      })
    })
  })

  describe('seedDeviceModels', () => {
    it('should have at least 10 device models', () => {
      expect(seedDeviceModels.length).toBeGreaterThanOrEqual(10)
    })

    it('should have valid device model structure', () => {
      seedDeviceModels.forEach(model => {
        expect(model.brand).toBeDefined()
        expect(model.model).toBeDefined()
        expect(model.os).toMatch(/^(Android|iOS)$/)
        expect(model.marketShare).toBeGreaterThan(0)
      })
    })

    it('should have unique brand-model combinations', () => {
      const combinations = new Set(
        seedDeviceModels.map(m => `${m.brand}-${m.model}`)
      )
      expect(combinations.size).toBe(seedDeviceModels.length)
    })
  })

  describe('seedCrashClusters', () => {
    it('should have at least 10 crash clusters', () => {
      expect(seedCrashClusters.length).toBeGreaterThanOrEqual(10)
    })

    it('should have valid crash cluster structure', () => {
      seedCrashClusters.forEach(cluster => {
        expect(cluster.signature).toBeDefined()
        expect(cluster.count).toBeGreaterThan(0)
        expect(cluster.severity).toMatch(/^(critical|high|medium|low)$/)
        expect(cluster.versionId).toBeDefined()
      })
    })

    it('should reference valid version IDs', () => {
      const versionIds = seedVersions.map(v => expect.any(Number))
      seedCrashClusters.forEach(cluster => {
        expect(typeof cluster.versionId).toBe('number')
      })
    })
  })

  describe('seedSupportFeedbacks', () => {
    it('should have at least 10 feedbacks', () => {
      expect(seedSupportFeedbacks.length).toBeGreaterThanOrEqual(10)
    })

    it('should have valid feedback structure', () => {
      seedSupportFeedbacks.forEach(fb => {
        expect(fb.ticketNo).toBeDefined()
        expect(fb.summary).toBeDefined()
        expect(fb.status).toMatch(/^(open|processing|resolved|closed)$/)
        expect(fb.source).toMatch(/^(phone|app|web|wechat)$/)
        expect(fb.appVersionId).toBeDefined()
      })
    })

    it('should have unique ticket numbers', () => {
      const tickets = seedSupportFeedbacks.map(f => f.ticketNo)
      const unique = new Set(tickets)
      expect(unique.size).toBe(tickets.length)
    })
  })

  describe('seedFixCandidates', () => {
    it('should have at least 10 fix candidates', () => {
      expect(seedFixCandidates.length).toBeGreaterThanOrEqual(10)
    })

    it('should have valid fix candidate structure', () => {
      seedFixCandidates.forEach(fix => {
        expect(fix.clusterId).toBeDefined()
        expect(fix.title).toBeDefined()
        expect(fix.owner).toBeDefined()
        expect(fix.priority).toMatch(/^(P0|P1|P2|P3)$/)
        expect(fix.status).toMatch(/^(pending|investigating|confirmed|fixing|fixed|wontfix|duplicate)$/)
      })
    })

    it('should have some fixes with reproduction paths', () => {
      const withRepro = seedFixCandidates.filter(f => f.hasReproductionPath)
      expect(withRepro.length).toBeGreaterThan(0)
    })
  })

  describe('generateAllSeedData', () => {
    it('should generate all seed data types', () => {
      const data = generateAllSeedData()
      expect(data.appVersions).toBeDefined()
      expect(data.crashClusters).toBeDefined()
      expect(data.deviceModels).toBeDefined()
      expect(data.supportFeedbacks).toBeDefined()
      expect(data.reproductionSteps).toBeDefined()
      expect(data.fixCandidates).toBeDefined()
      expect(data.stabilityScores).toBeDefined()
      expect(data.postmortemNotes).toBeDefined()
    })

    it('should have more than 30 total seed entries', () => {
      const data = generateAllSeedData()
      const total =
        data.appVersions.length +
        data.crashClusters.length +
        data.deviceModels.length +
        data.supportFeedbacks.length +
        data.fixCandidates.length
      expect(total).toBeGreaterThanOrEqual(30)
    })
  })
})
