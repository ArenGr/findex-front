import { describe, expect, it, vi, afterEach } from 'vitest'
import { formatAverage, formatRate, relativeTime } from '~/utils/format'

describe('formatRate', () => {
  it('renders a rate at two places, the scale a rate board shows', () => {
    expect(formatRate('367.0000')).toBe('367.00')
    expect(formatRate('361.5000')).toBe('361.50')
  })

  /**
   * A missing rate must read as missing. Rendering it as 0.00 would put a
   * number on the board that no organization is offering.
   */
  it('renders a missing rate as a dash, never as zero', () => {
    expect(formatRate(null)).toBe('—')
    expect(formatRate(undefined)).toBe('—')
    expect(formatRate('')).toBe('—')
    expect(formatRate('not a number')).toBe('—')
  })

  it('leaves the value alone rather than rounding away a real difference', () => {
    expect(formatRate('366.9900')).toBe('366.99')
  })
})

describe('formatAverage', () => {
  it('handles the empty market, where there is no average to show', () => {
    expect(formatAverage(null)).toBe('—')
    expect(formatAverage(417.0882)).toBe('417.09')
  })
})

describe('relativeTime', () => {
  afterEach(() => vi.useRealTimers())

  it('describes how long ago a rate was read', () => {
    vi.useFakeTimers().setSystemTime(new Date('2026-09-08T12:00:00Z'))

    expect(relativeTime('2026-09-08T10:00:00Z', 'en')).toBe('2 hours ago')
    expect(relativeTime('2026-09-05T12:00:00Z', 'en')).toBe('3 days ago')
  })

  /**
   * A rate with no reading time is not a fresh one, and must not be described
   * as though it were.
   */
  it('says nothing at all when the reading time is unknown', () => {
    expect(relativeTime(null, 'en')).toBe('')
    expect(relativeTime('nonsense', 'en')).toBe('')
  })
})
