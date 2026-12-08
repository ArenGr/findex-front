import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Translations, checked by a test rather than by reading the page.
 *
 * A missing key does not throw - vue-i18n renders the key itself - so
 * "rates.view_all" appears on the page looking almost like a label and ships.
 * Every check here exists because that happened.
 *
 * The locale files are read from disk rather than imported: the i18n module
 * precompiles a JSON resource into a message AST at build time, so an import
 * yields compiled nodes - loc offsets and all - instead of the keys.
 */

type Tree = Record<string, unknown>

function locale(code: string): Tree {
  return JSON.parse(readFileSync(join(process.cwd(), 'i18n/locales', `${code}.json`), 'utf8'))
}

function flatten(tree: Tree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    value !== null && typeof value === 'object'
      ? flatten(value as Tree, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  )
}

function vueFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) return vueFiles(path)
    return path.endsWith('.vue') ? [path] : []
  })
}

const known = new Set(flatten(locale('en')))

describe('translations', () => {
  it('defines the same keys in every locale', () => {
    const base = [...known].sort()

    expect(flatten(locale('hy')).sort()).toEqual(base)
    expect(flatten(locale('ru')).sort()).toEqual(base)
  })

  /**
   * Every literal key a component asks for must resolve. Keys assembled from
   * a variable are covered separately below, since this scan cannot see what
   * the variable holds.
   */
  it('defines every key the components ask for', () => {
    const missing: string[] = []

    for (const file of vueFiles(join(process.cwd(), 'app'))) {
      const source = readFileSync(file, 'utf8')

      for (const [, key] of source.matchAll(/\bt\(\s*'([a-z0-9_.]+)'/gi)) {
        if (!known.has(key)) missing.push(`${key} in ${file.replace(process.cwd(), '')}`)
      }
    }

    expect(missing).toEqual([])
  })

  /**
   * The keys assembled from a variable, listed explicitly. Every value the
   * corresponding union can take belongs here, so adding a rate type to the
   * API without translating it fails this rather than reaching a page.
   */
  it('defines every key built from a variable', () => {
    const dynamic = [
      ...['cash', 'non_cash', 'card', 'transfer', 'cross', 'central_bank']
        .map(type => `rates.rate_type.${type}`),
      ...['bank', 'exchange'].map(market => `rates.markets.${market}`),
      ...['bank', 'exchange', 'insurance', 'tourism', 'other']
        .map(type => `organizations.types.${type}`),
      ...['mortgages', 'personal-loans', 'banking', 'credit-cards',
        'business-loans', 'investing', 'student-loans']
        .flatMap(slug => [`banks.category.${slug}.title`, `banks.category.${slug}.intro`]),
      ...['secondary_market', 'primary_market', 'young_family', 'nmc']
        .map(category => `mortgages.category.${category}`),
      ...['apr', 'nominal', 'none'].map(basis => `mortgages.basis.${basis}`),
      ...['included', 'not_needed', 'flexible'].map(o => `travel.flight.${o}`),
      ...['any', 'breakfast', 'half_board', 'full_board', 'all_inclusive']
        .map(o => `travel.meal.${o}`),
      ...['plus_3', 'plus_7', 'month'].map(o => `travel.flexibility.${o}`),
      ...['lowest_price', 'best_value', 'better_hotel', 'direct_flight', 'good_location', 'all_inclusive']
        .map(o => `travel.priority.${o}`),
      ...['under_300k', '300k_600k', '600k_1m', '1m_2m', 'over_2m']
        .map(o => `travel.budget_band.${o}`),
      ...[1, 2, 3].flatMap(n => [`travel.step_title_${n}`, `travel.how_${n}_title`, `travel.how_${n}_body`]),
      ...['free', 'once', 'compare'].map(o => `travel.hero_point_${o}`),
      ...['free', 'same', 'private'].map(o => `insurance.hero_point_${o}`),
      ...[1, 2, 3].flatMap(n => [`insurance.how_${n}_title`, `insurance.how_${n}_body`]),
      'travel.hotel.any', 'travel.hotel.stars',
      ...['15m', '30m', '1h'].map(w => `exchange.window.${w}`),
      'exchange.office_buying', 'exchange.office_selling',
      ...['rate_only', 'rate_varies', 'floating', 'subsidy', 'promo', 'promo_expired', 'stale']
        .flatMap(badge => [`mortgages.badge.${badge}`, `mortgages.badge_hint.${badge}`]),
      ...['sell', 'buy'].map(intent => `rates.intent_${intent}`),
      ...['asc', 'desc'].map(direction => `rates.sorted_${direction}`),
      'rates.summary_best_sell',
      'rates.summary_best_buy',
    ]

    expect(dynamic.filter(key => !known.has(key))).toEqual([])
  })
})
