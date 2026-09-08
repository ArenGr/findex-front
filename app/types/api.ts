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
  logo_url: string | null
  country_code: string
  /** Every translation; the client picks. See Organization::descriptions(). */
  descriptions: Record<Locale, string | null>
  /** Whether this type publishes currency rates at all. */
  has_rates: boolean
  /**
   * Present as a pair, or not at all when the query did not ask for the
   * aggregates. `rating` is null for an organization nobody has reviewed.
   *
   * A number rather than a fixed-scale string, unlike the rates - it is a
   * statistic, not an exact decimal. See OrganizationResource.
   */
  rating?: number | null
  reviews_count?: number
}

export interface Review {
  id: number
  /** A display name and nothing else - never whether they have an account. */
  author: string
  rating: number
  comment: string
  branch: string | null
  created_at: string | null
  reply: { body: string, created_at: string | null } | null
}

/** A branch as an organization's own page shows it, with the full week. */
export interface OrganizationBranch extends Branch {
  /** The one row id this API publishes - see BranchResource for why. */
  id: number
  organization: string
  hours_weekly: Array<{
    from: string
    to: string
    hours: [string, string] | null
  }>
}

/** One of an organization's rates, with the market context to judge it by. */
export interface OrganizationRate {
  currency: Currency
  buy_rate: string
  sell_rate: string
  spread: string
  /** Whether this is the best in the country for that side. */
  is_best_buy: boolean
  is_best_sell: boolean
  scraped_at: string | null
  changed_at: string | null
}

export interface OrganizationRateGroup {
  rate_type: RateType
  rates: OrganizationRate[]
}

export interface OrganizationProfile extends Organization {
  branches: OrganizationBranch[]
  reviews: Review[]
  rates: {
    groups: OrganizationRateGroup[]
    currencies: number
    updated_at: string | null
  }
}

export interface OrganizationDirectory {
  data: Organization[]
  meta: {
    type: OrganizationType | null
    query: string | null
    available_types: OrganizationType[]
  }
  pagination: Pagination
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

export interface ArticleWriter {
  slug: string
  name: string
  initials: string
  expertise: string | null
}

/**
 * An article. `body` and `edited_by` are present on the detail endpoint only -
 * a card does not need the whole piece, and a list of them needs it less.
 *
 * `body` is plain text with paragraphs separated by blank lines, never HTML.
 */
export interface Article {
  slug: string
  title: string
  excerpt: string | null
  summary: string
  language: Locale
  featured_image_url: string | null
  published_at: string | null
  reading_minutes: number
  writer: ArticleWriter
  body?: string
  edited_by?: string | null
}

export interface ArticleList {
  data: Article[]
  meta: {
    language: Locale | null
    available_languages: Locale[]
  }
  pagination: Pagination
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
