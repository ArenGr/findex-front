import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import BoardTable from '~/components/rates/BoardTable.vue'
import type { Branch, BoardRate } from '~/types/api'

function row(name: string, buy: string, sell: string, extra: Partial<BoardRate> = {}): BoardRate {
  return {
    organization: { slug: name.toLowerCase(), name, type: 'bank' },
    currency: 'USD',
    rate_type: 'cash',
    buy_rate: buy,
    sell_rate: sell,
    spread: (Number(sell) - Number(buy)).toFixed(4),
    source_url: null,
    scraped_at: null,
    rank: 1,
    changed_at: null,
    is_stale: false,
    distance_km: null,
    branch: null,
    converted: null,
    ...extra,
  }
}

function branch(extra: Partial<Branch> = {}): Branch {
  return {
    name: 'Head office',
    address: 'Republic Square',
    city: 'Yerevan',
    latitude: 40.1776,
    longitude: 44.5126,
    is_open: null,
    hours_today: null,
    directions_url: null,
    ...extra,
  }
}

const base = {
  intent: 'sell' as const,
  sort: 'best' as const,
  direction: 'desc' as const,
  currencyCode: 'USD',
  amount: null,
  hasLocation: false,
}

describe('BoardTable', () => {
  it('badges the market leader and numbers the rest', async () => {
    const c = await mountSuspended(BoardTable, {
      props: { ...base, rates: [row('Alpha', '365.0000', '370.0000'), row('Beta', '360.0000', '372.0000', { rank: 2 })] },
    })

    const rows = c.findAll('tbody tr')
    expect(rows[0]!.text()).toContain('Best')
    expect(rows[1]!.text()).not.toContain('Best')
    expect(rows[1]!.findAll('td')[0]!.text()).toBe('2')
  })

  /**
   * The rate that answers the visitor's intent carries the emphasis. Getting
   * this backwards would highlight the column they are not transacting on.
   */
  it('emphasises the buy column when the visitor is selling', async () => {
    const c = await mountSuspended(BoardTable, {
      props: { ...base, intent: 'sell', rates: [row('Alpha', '365.0000', '370.0000')] },
    })

    const cells = c.findAll('tbody td')
    expect(cells[1]!.classes()).toContain('text-primary')
    expect(cells[2]!.classes()).toContain('text-muted')
  })

  it('emphasises the sell column when the visitor is buying', async () => {
    const c = await mountSuspended(BoardTable, {
      props: { ...base, intent: 'buy', rates: [row('Alpha', '365.0000', '370.0000')] },
    })

    const cells = c.findAll('tbody td')
    expect(cells[1]!.classes()).toContain('text-muted')
    expect(cells[2]!.classes()).toContain('text-accent-red')
  })

  it('only shows a total column once an amount has been entered', async () => {
    const without = await mountSuspended(BoardTable, {
      props: { ...base, rates: [row('Alpha', '365.0000', '370.0000')] },
    })
    expect(without.text()).not.toContain('You receive')

    const withAmount = await mountSuspended(BoardTable, {
      props: {
        ...base,
        amount: '1000.00',
        rates: [row('Alpha', '365.0000', '370.0000', { converted: '365000.00' })],
      },
    })
    expect(withAmount.text()).toContain('You receive')
    expect(withAmount.text()).toContain('365,000')
  })

  it('only shows a distance column once a location has been shared', async () => {
    const without = await mountSuspended(BoardTable, {
      props: { ...base, rates: [row('Alpha', '365.0000', '370.0000')] },
    })
    expect(without.text()).not.toContain('Distance')

    const withLocation = await mountSuspended(BoardTable, {
      props: {
        ...base,
        hasLocation: true,
        rates: [row('Alpha', '365.0000', '370.0000', { distance_km: 0.42 })],
      },
    })
    expect(withLocation.text()).toContain('Distance')
    expect(withLocation.text()).toContain('420 m')
  })

  /**
   * Three states, never two. A branch with no hours on file must say nothing -
   * calling it closed sends someone away from an open door.
   */
  it('says nothing about availability when there are no hours on file', async () => {
    const unknown = await mountSuspended(BoardTable, {
      props: { ...base, rates: [row('Alpha', '365.0000', '370.0000', { branch: branch({ is_open: null }) })] },
    })
    expect(unknown.text()).not.toContain('Open now')
    expect(unknown.text()).not.toContain('Closed')

    const open = await mountSuspended(BoardTable, {
      props: { ...base, rates: [row('Alpha', '365.0000', '370.0000', { branch: branch({ is_open: true }) })] },
    })
    expect(open.text()).toContain('Open now')

    const shut = await mountSuspended(BoardTable, {
      props: { ...base, rates: [row('Alpha', '365.0000', '370.0000', { branch: branch({ is_open: false }) })] },
    })
    expect(shut.text()).toContain('Closed')
  })

  it('offers directions only when a single branch was identified', async () => {
    const withBranch = await mountSuspended(BoardTable, {
      props: {
        ...base,
        rates: [row('Alpha', '365.0000', '370.0000', {
          branch: branch({ directions_url: 'https://www.google.com/maps/dir/?api=1&destination=40.1776,44.5126' }),
        })],
      },
    })
    const link = withBranch.find('tbody a')
    expect(link.exists()).toBe(true)
    expect(link.attributes('rel')).toBe('noopener noreferrer')

    const withoutBranch = await mountSuspended(BoardTable, {
      props: { ...base, rates: [row('Alpha', '365.0000', '370.0000')] },
    })
    expect(withoutBranch.find('tbody a').exists()).toBe(false)
  })

  it('asks for a new sort, and reverses the one already applied', async () => {
    const c = await mountSuspended(BoardTable, {
      props: { ...base, sort: 'spread', rates: [row('Alpha', '365.0000', '370.0000')] },
    })

    const headings = c.findAll('thead button')
    await headings[3]!.trigger('click')

    expect(c.emitted('sort')).toBeTruthy()
    expect(c.emitted('sort')![0]).toEqual(['spread'])
  })

  it('marks the sorted column for assistive technology', async () => {
    const c = await mountSuspended(BoardTable, {
      props: { ...base, sort: 'spread', direction: 'asc', rates: [row('Alpha', '365.0000', '370.0000')] },
    })

    // Only the sortable headings carry aria-sort at all; the row-number
    // column is not sortable and correctly has none.
    const sorted = c.findAll('thead th').filter((th) => {
      const value = th.attributes('aria-sort')
      return value !== undefined && value !== 'none'
    })
    expect(sorted).toHaveLength(1)
    expect(sorted[0]!.attributes('aria-sort')).toBe('ascending')
  })

  it('flags a stale rate so it does not read as current', async () => {
    const c = await mountSuspended(BoardTable, {
      props: {
        ...base,
        rates: [row('Alpha', '365.0000', '370.0000', { is_stale: true, scraped_at: '2020-01-01T00:00:00Z' })],
      },
    })

    const updated = c.findAll('tbody td').at(-1)!
    expect(updated.classes()).toContain('text-accent-red')
  })
})
