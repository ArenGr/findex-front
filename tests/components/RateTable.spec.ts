import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import RateTable from '~/components/rates/RateTable.vue'
import type { Rate } from '~/types/api'

function rate(name: string, buy: string, sell: string): Rate {
  return {
    organization: { slug: name.toLowerCase(), name, type: 'bank' },
    currency: 'USD',
    rate_type: 'cash',
    buy_rate: buy,
    sell_rate: sell,
    spread: String(Number(sell) - Number(buy)),
    source_url: null,
    scraped_at: null,
  }
}

describe('RateTable', () => {
  it('renders every rate the API returned, in the order it returned them', async () => {
    const component = await mountSuspended(RateTable, {
      props: {
        rates: [rate('Alpha', '362.0000', '367.0000'), rate('Beta', '361.0000', '364.0000')],
        currencyCode: 'USD',
      },
    })

    const rows = component.findAll('tbody tr')
    expect(rows).toHaveLength(2)
    // The API already ranked these. The table must not re-sort them.
    expect(rows[0]!.text()).toContain('Alpha')
    expect(rows[1]!.text()).toContain('Beta')
  })

  /**
   * The two best numbers on the board have to be findable without reading
   * every row. Best buy is the highest, best sell the lowest - from the
   * visitor's side, never the institution's.
   */
  it('marks the highest buy and the lowest sell', async () => {
    const component = await mountSuspended(RateTable, {
      props: {
        rates: [rate('Alpha', '362.0000', '367.0000'), rate('Beta', '361.0000', '364.0000')],
        currencyCode: 'USD',
      },
    })

    const rows = component.findAll('tbody tr')

    expect(rows[0]!.findAll('td')[0]!.classes()).toContain('text-primary')
    expect(rows[0]!.findAll('td')[1]!.classes()).not.toContain('text-accent-red')

    expect(rows[1]!.findAll('td')[0]!.classes()).not.toContain('text-primary')
    expect(rows[1]!.findAll('td')[1]!.classes()).toContain('text-accent-red')
  })

  it('says so when a currency has no rates, rather than showing an empty table', async () => {
    const component = await mountSuspended(RateTable, {
      props: { rates: [], currencyCode: 'USD' },
    })

    expect(component.findAll('tbody tr')).toHaveLength(1)
    expect(component.text()).toContain('USD')
  })
})
