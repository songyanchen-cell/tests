import { describe, it, expect } from 'vitest'
import {
  calculateStabilityScore,
  getStabilityLevel,
  getStabilityColor,
  calculateDeviceImpactScore,
  mergeCrashClusters,
  formatDate,
  getSeverityPriority,
  getPriorityClass,
  getStatusType
} from '@/utils/calculations'

describe('calculations', () => {
  describe('calculateStabilityScore', () => {
    it('should calculate score correctly for low crash rate', () => {
      const result = calculateStabilityScore(0.01, 0.1, 2)
      expect(result.score).toBeGreaterThan(70)
      expect(result.breakdown).toBeDefined()
    })

    it('should calculate score correctly for high crash rate', () => {
      const result = calculateStabilityScore(0.05, 0.5, 10)
      expect(result.score).toBeLessThan(50)
    })

    it('should return score between 0 and 100', () => {
      const result = calculateStabilityScore(0.1, 0.8, 20)
      expect(result.score).toBeGreaterThanOrEqual(0)
      expect(result.score).toBeLessThanOrEqual(100)
    })
  })

  describe('getStabilityLevel', () => {
    it('should return excellent for score >= 90', () => {
      expect(getStabilityLevel(95)).toBe('excellent')
      expect(getStabilityLevel(90)).toBe('excellent')
    })

    it('should return good for score >= 80', () => {
      expect(getStabilityLevel(85)).toBe('good')
      expect(getStabilityLevel(80)).toBe('good')
    })

    it('should return fair for score >= 60', () => {
      expect(getStabilityLevel(70)).toBe('fair')
      expect(getStabilityLevel(60)).toBe('fair')
    })

    it('should return poor for score >= 40', () => {
      expect(getStabilityLevel(50)).toBe('poor')
      expect(getStabilityLevel(40)).toBe('poor')
    })

    it('should return critical for score < 40', () => {
      expect(getStabilityLevel(30)).toBe('critical')
      expect(getStabilityLevel(0)).toBe('critical')
    })
  })

  describe('getStabilityColor', () => {
    it('should return correct colors for each level', () => {
      expect(getStabilityColor('excellent')).toBe('#67C23A')
      expect(getStabilityColor('good')).toBe('#85CE61')
      expect(getStabilityColor('fair')).toBe('#E6A23C')
      expect(getStabilityColor('poor')).toBe('#F56C6C')
      expect(getStabilityColor('critical')).toBe('#909399')
    })
  })

  describe('calculateDeviceImpactScore', () => {
    it('should calculate impact score based on market share and crashes', () => {
      const score = calculateDeviceImpactScore(10, 100, 2, 5)
      expect(score).toBeGreaterThan(0)
    })

    it('should weight market share heavily', () => {
      const highMarketScore = calculateDeviceImpactScore(20, 50, 1, 5)
      const lowMarketScore = calculateDeviceImpactScore(5, 50, 1, 5)
      expect(highMarketScore).toBeGreaterThan(lowMarketScore)
    })
  })

  describe('mergeCrashClusters', () => {
    it('should merge clusters with similar signatures', () => {
      const clusters = [
        { signature: 'NullPointerException at line 10', count: 5 },
        { signature: 'NullPointerException at line 20', count: 3 }
      ]
      const merged = mergeCrashClusters(clusters)
      expect(merged.size).toBeLessThanOrEqual(clusters.length)
    })

    it('should accumulate crash counts', () => {
      const clusters = [
        { signature: 'Error A', count: 5 },
        { signature: 'Error A', count: 3 }
      ]
      const merged = mergeCrashClusters(clusters)
      expect(merged.get('Error A')).toBe(8)
    })
  })

  describe('formatDate', () => {
    it('should format date correctly', () => {
      const formatted = formatDate('2024-01-15')
      expect(formatted).toContain('2024')
      expect(formatted).toContain('01')
      expect(formatted).toContain('15')
    })
  })

  describe('getSeverityPriority', () => {
    it('should return correct priority order', () => {
      expect(getSeverityPriority('critical')).toBeLessThan(getSeverityPriority('high'))
      expect(getSeverityPriority('high')).toBeLessThan(getSeverityPriority('medium'))
      expect(getSeverityPriority('medium')).toBeLessThan(getSeverityPriority('low'))
    })
  })

  describe('getPriorityClass', () => {
    it('should return correct CSS class for each priority', () => {
      expect(getPriorityClass('P0')).toBe('danger')
      expect(getPriorityClass('P1')).toBe('warning')
      expect(getPriorityClass('P2')).toBe('info')
      expect(getPriorityClass('P3')).toBe('')
    })
  })

  describe('getStatusType', () => {
    it('should return correct type for feedback status', () => {
      expect(getStatusType('resolved')).toBe('success')
      expect(getStatusType('processing')).toBe('warning')
      expect(getStatusType('open')).toBe('info')
    })

    it('should return correct type for fix candidate status', () => {
      expect(getStatusType('confirmed')).toBe('success')
      expect(getStatusType('investigating')).toBe('warning')
      expect(getStatusType('fixed')).toBe('success')
    })
  })
})
