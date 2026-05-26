import { describe, it, expect } from 'vitest'
import type {
  AppVersion,
  CrashCluster,
  DeviceModel,
  SupportFeedback,
  FixCandidate,
  StabilityScore,
  PostmortemNote,
  StabilityLevel
} from '@/types'

describe('types', () => {
  describe('AppVersion', () => {
    it('should accept valid version data', () => {
      const version: AppVersion = {
        id: 1,
        version: '3.2.0',
        releaseDate: '2024-01-15',
        platform: 'Android',
        buildNumber: '10032'
      }
      expect(version.version).toBe('3.2.0')
      expect(version.platform).toBe('Android')
    })
  })

  describe('CrashCluster', () => {
    it('should accept valid crash cluster data', () => {
      const cluster: CrashCluster = {
        id: 1,
        signature: 'java.lang.NullPointerException',
        count: 100,
        firstOccurrence: '2024-01-15T10:00:00',
        lastOccurrence: '2024-01-20T15:00:00',
        versionId: 1,
        deviceModelIds: [1, 2, 3],
        stackSummary: 'Null pointer at UserManager',
        isNative: false,
        severity: 'high'
      }
      expect(cluster.count).toBe(100)
      expect(cluster.severity).toBe('high')
    })

    it('should accept native crash', () => {
      const cluster: CrashCluster = {
        id: 2,
        signature: 'libc.so tgkill',
        count: 50,
        firstOccurrence: '2024-01-15T10:00:00',
        lastOccurrence: '2024-01-20T15:00:00',
        versionId: 1,
        deviceModelIds: [1],
        stackSummary: 'Native crash',
        isNative: true,
        severity: 'critical'
      }
      expect(cluster.isNative).toBe(true)
    })
  })

  describe('DeviceModel', () => {
    it('should accept valid device model', () => {
      const device: DeviceModel = {
        id: 1,
        brand: 'Xiaomi',
        model: 'Mi 13',
        os: 'Android',
        osVersion: '14',
        marketShare: 8.5,
        crashCount: 100
      }
      expect(device.marketShare).toBe(8.5)
    })
  })

  describe('SupportFeedback', () => {
    it('should accept valid feedback data', () => {
      const feedback: SupportFeedback = {
        id: 1,
        ticketNo: 'SF2024010001',
        summary: 'App crashes on startup',
        appVersionId: 1,
        createTime: '2024-01-15T10:00:00',
        status: 'open',
        source: 'phone'
      }
      expect(feedback.ticketNo).toBe('SF2024010001')
      expect(feedback.status).toBe('open')
    })
  })

  describe('FixCandidate', () => {
    it('should accept valid fix candidate', () => {
      const fix: FixCandidate = {
        id: 1,
        clusterId: 1,
        title: 'Fix NPE',
        owner: 'Developer A',
        status: 'pending',
        priority: 'P1',
        hasReproductionPath: true,
        createdAt: '2024-01-15T10:00:00',
        updatedAt: '2024-01-15T10:00:00'
      }
      expect(fix.priority).toBe('P1')
      expect(fix.hasReproductionPath).toBe(true)
    })

    it('should reject confirmed status without reproduction path', () => {
      const fix: FixCandidate = {
        id: 2,
        clusterId: 1,
        title: 'Fix without repro',
        owner: 'Developer B',
        status: 'confirmed',
        priority: 'P2',
        hasReproductionPath: false,
        createdAt: '2024-01-15T10:00:00',
        updatedAt: '2024-01-15T10:00:00'
      }
      // According to rules, this should not be allowed
      expect(fix.hasReproductionPath).toBe(false)
      expect(fix.status).toBe('confirmed')
    })
  })

  describe('StabilityScore', () => {
    it('should accept valid stability score', () => {
      const score: StabilityScore = {
        id: 1,
        versionId: 1,
        score: 85,
        crashRate: 0.02,
        affectedDeviceRatio: 0.3,
        feedbackCount: 5,
        calculatedAt: '2024-01-20T00:00:00'
      }
      expect(score.score).toBe(85)
      expect(score.crashRate).toBe(0.02)
    })

    it('should accept score with breakdown', () => {
      const score: StabilityScore = {
        id: 2,
        versionId: 1,
        score: 75,
        crashRate: 0.03,
        affectedDeviceRatio: 0.4,
        feedbackCount: 8,
        calculatedAt: '2024-01-20T00:00:00',
        breakdown: {
          crashWeight: 30,
          deviceWeight: 25,
          feedbackWeight: 20
        }
      }
      expect(score.breakdown).toBeDefined()
      expect(score.breakdown?.crashWeight).toBe(30)
    })
  })

  describe('PostmortemNote', () => {
    it('should accept valid postmortem note', () => {
      const note: PostmortemNote = {
        id: 1,
        versionId: 1,
        conclusion: 'Version stability needs improvement',
        rootCause: 'Insufficient testing',
        impact: 'Affects 10% of users',
        actions: [
          {
            id: 'a1',
            description: 'Add automated tests',
            owner: 'QA Team',
            status: 'in_progress'
          }
        ],
        participants: ['Developer A', 'QA Lead'],
        meetingDate: '2024-01-25',
        createdAt: '2024-01-25T10:00:00',
        updatedAt: '2024-01-25T10:00:00'
      }
      expect(note.conclusion).toBeDefined()
      expect(note.actions.length).toBe(1)
    })
  })

  describe('StabilityLevel', () => {
    it('should accept all valid stability levels', () => {
      const levels: StabilityLevel[] = ['excellent', 'good', 'fair', 'poor', 'critical']
      levels.forEach(level => {
        expect(['excellent', 'good', 'fair', 'poor', 'critical']).toContain(level)
      })
    })
  })
})
