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

export type RateSort = 'best' | 'buy' | 'sell' | 'spread' | 'updated' | 'name' | 'distance'

export type SortDirection = 'asc' | 'desc'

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
  average_buy: string | null
  average_sell: string | null
  spread: string | null
}

/**
 * Three states, never two: true, false, and null for "no hours on file".
 * A branch we know nothing about is not a closed one.
 */
export interface Branch {
  name: string
  address: string | null
  city: string | null
  latitude: number | null
  longitude: number | null
  is_open: boolean | null
  hours_today: [string, string] | null
  directions_url: string | null
}

/** A rate as the board shows it - the plain rate plus its market context. */
export interface BoardRate extends Rate {
  /** Rank in the whole market, not on the page. Equal rates share a rank. */
  rank: number | null
  /** When the rate last moved. Null means not seen to move since we started. */
  changed_at: string | null
  is_stale: boolean
  distance_km: number | null
  /** Only present when a single branch is identifiable. */
  branch: Branch | null
  /** The visitor's amount at this rate. Null unless they entered one. */
  converted: string | null
}

/**
 * What the board says about the market as a whole, computed over every
 * matching rate rather than the page on screen.
 *
 * Counts are numbers; every rate-shaped figure is a fixed-scale string, for
 * the same reason the rates themselves are.
 */
export interface MarketSummary {
  rates: number
  organizations: number
  best: string | null
  worst: string | null
  spread: string | null
  average: string | null
  saving: string | null
  all_stale: boolean
}

export interface RateBoardMeta {
  currency: string
  rate_type: RateType
  intent: RateIntent
  sort: RateSort
  direction: SortDirection
  amount: string | null
  is_narrowed: boolean
  market: MarketSummary
  available_rate_types: RateType[]
  /** Somewhere to go when this combination has no rows. */
  suggested_rate_type: RateType | null
  central_bank: Rate | null
  updated_at: string | null
}

export interface Pagination {
  page: number
  per_page: number
  total: number
  last_page: number
}

export interface RateBoard {
  data: BoardRate[]
  meta: RateBoardMeta
  pagination: Pagination
}

/**
 * The best few rates for one currency - a teaser, with the full board a link
 * away. Rates are keyed by rate type, and only types with rows appear.
 */
export interface CurrencyHighlight {
  currency: Currency
  rate_types: RateType[]
  rates: Partial<Record<RateType, BoardRate[]>>
}

export interface RateHighlights {
  data: CurrencyHighlight[]
  meta: {
    intent: RateIntent
    currencies: number
    limit: number
  }
}

/** What the board can be narrowed by, built from what actually exists. */
export interface RateFilterOptions {
  currencies: Currency[]
  rate_types: RateType[]
  organization_types: OrganizationType[]
  organizations: OrganizationRef[]
  cities: string[]
}

export interface RateHistoryPoint {
  date: string
  buy: string
  sell: string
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
