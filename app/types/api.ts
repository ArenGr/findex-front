/**
 * The shapes the Findex API actually returns.
 *
 * Named after the domain, not after the pages that happen to render them: the
 * same API serves this website, a future mobile app and partner integrations,
 * and a type called `RatesPageProps` would be a lie the first time something
 * other than the page used it.
 */

export type RateType =
  | 'cash'
  | 'non_cash'
  | 'card'
  | 'transfer'
  | 'cross'
  | 'central_bank'

export type OrganizationType =
  | 'bank'
  | 'exchange'
  | 'insurance'
  | 'tourism'
  | 'other'

/** What the visitor is doing, which is what decides the ranking. */
export type RateIntent = 'sell' | 'buy'

export type RateSort = 'best' | 'buy' | 'sell' | 'spread' | 'updated' | 'name'

export type Locale = 'hy' | 'en' | 'ru'

export interface OrganizationRef {
  slug: string
  name: string
  type: OrganizationType
}

export interface Organization extends OrganizationRef {
  website: string | null
  logoUrl: string | null
  countryCode: string
  /** Every translation; the client picks. See Organization::descriptions(). */
  descriptions: Record<Locale, string | null>
}

/**
 * Rates come across as strings, and stay strings until something needs to do
 * arithmetic on them. They are exact decimals at a fixed scale of 4, and the
 * moment one is parsed into a JavaScript number somebody eventually renders
 * 366.99999.
 */
export interface Rate {
  organization: OrganizationRef
  currency: string
  rate_type: RateType
  buy_rate: string
  sell_rate: string
  spread: string
  source_url: string | null
  scraped_at: string | null
}

export interface Currency {
  code: string
  name: string
  symbol: string | null
}

export interface MarketAverage {
  organizations: number
  average_buy: number | null
  average_sell: number | null
  spread: number | null
}

export interface RateHistoryPoint {
  date: string
  buy: number
  sell: number
  organizations: number
}

/** Everything the per-currency landing page needs, in one request. */
export interface CurrencyBoard {
  currency: Currency
  rates: Rate[]
  best: {
    highest_buy: Rate | null
    lowest_sell: Rate | null
  }
  average: MarketAverage
  central_bank: Rate | null
  history: RateHistoryPoint[]
}

export interface CurrencyBoardMeta {
  rate_type: RateType
  intent: RateIntent
  available_rate_types: RateType[]
  updated_at: string | null
}

/* --- envelopes --- */

export interface ApiResource<T> {
  data: T
}

export interface ApiCollection<T, M = Record<string, unknown>> {
  data: T[]
  meta: M
}

/**
 * The error shape every endpoint uses. `code` is the stable, machine-readable
 * half - branch on that, never on `message`, which is prose and may be
 * translated.
 */
export interface ApiError {
  message: string
  code: string
  status: number
  /** Present on 422 only. */
  errors?: Record<string, string[]>
  context?: Record<string, unknown>
}
