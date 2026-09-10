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
    /** Whether the listing was limited to organizations somebody has reviewed. */
    rated: boolean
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

export interface TravelCountry {
  code: string
  name: string
  flag: string
  /** Whether an agency is currently taking requests for it. */
  is_served: boolean
}

export interface TravelOptions {
  data: {
    countries: TravelCountry[]
    featured_destinations: string[]
    served_destinations: string[]
    flight_preferences: string[]
    hotel_preferences: string[]
    meal_preferences: string[]
    priorities: string[]
    date_flexibility: string[]
    budget_bands: Array<{ key: string, min_amd: number | null, max_amd: number | null }>
    budget_currencies: string[]
  }
  meta: {
    max_destinations: number
    max_priorities: number
    max_children: number
    max_child_age: number
    max_adults: number
    open_for_days: number
  }
}

export interface TravelRequest {
  id: number
  status: 'submitted' | 'closed'
  is_open: boolean
  expires_at: string | null
  departure_location: string | null
  destinations: string[]
  open_to_suggestions: boolean
  hotel_name: string | null
  check_in: string | null
  check_out: string | null
  nights: number
  date_flexibility: string | null
  adults: number
  children: number
  child_ages: number[]
  party_size: number
  preferences: {
    flight: string
    hotel: string
    meals: string
    priorities: string[]
    insurance: boolean
  }
  budget: { min_amd: string | null, max_amd: string | null, currency: string }
  notes: string | null
  locale: string
  created_at: string | null
  requester_name: string | null
}

export interface TravelOffer {
  id: number
  price_amount: string
  price_currency: string
  offered_hotel_name: string | null
  hotel_stars: number | null
  flight_included: boolean | null
  flight_type: string | null
  flight_details: string | null
  meal_plan: string | null
  transfer_included: boolean | null
  insurance_included: boolean | null
  inclusions: string | null
  promo_code: string | null
  promo_note: string | null
  is_selected: boolean
  selected_at: string | null
  organization: { slug: string, name: string }
  response_id: number
  reply_text: string | null
  valid_until: string | null
  /** An offer past its own deadline. Shown, but never ranked above a live one. */
  has_expired: boolean
  contact: Partial<Record<'phone' | 'whatsapp' | 'telegram' | 'instagram', string>>
}

export interface TravelOfferList {
  data: TravelOffer[]
  meta: {
    count: number
    agencies: number
    currencies: string[]
    is_open: boolean
    selected_id: number | null
  }
}

/** What the market did, not just what came back. */
export interface TravelProgress {
  contacted: number
  viewed: number
  answered: number
  declined: number
}

/** One agency's own view, reached with their token. */
export interface PartnerResponseView {
  data: {
    organization: { slug: string, name: string }
    status: 'pending' | 'responded' | 'declined'
    trip: Omit<TravelRequest, 'requester_name'>
    offer: {
      id: number
      status: string
      reply_text: string | null
      valid_until: string | null
      contact: Record<string, string>
      suggestions: TravelOffer[]
    }
  }
  meta: {
    is_open: boolean
    closes_at: string | null
    max_suggestions: number
    currencies: string[]
  }
}

export interface ExchangeOptions {
  data: {
    currencies: Array<{ code: string, minimum: number | null }>
    cities: string[]
    valid_for: string[]
    directions: string[]
  }
  meta: { default_valid_for: string }
}

export interface ExchangeRequest {
  id: number
  /** Short and spoken - read out at a counter, not copied and pasted. */
  code: string
  currency: string
  amount: string
  rate_field: string
  direction: 'selling' | 'buying'
  preferred_city: string | null
  notes: string | null
  expires_at: string | null
  is_open: boolean
  created_at: string | null
}

export interface ExchangeOffer {
  id: number
  /** An office is a letter until its offer is accepted. */
  letter: string | null
  status: 'pending' | 'responded' | 'declined' | 'accepted'
  posted_rate: string | null
  offered_rate: string | null
  /** How much better than the office's own board. */
  improvement: string | null
  total_amd: string | null
  reply_text: string | null
  responded_at: string | null
  organization: { slug: string, name: string } | null
  is_accepted: boolean
  accepted_at: string | null
  outcome: string | null
}

export interface ExchangeRequestView {
  data: ExchangeRequest
  meta: {
    offers: ExchangeOffer[]
    progress: { contacted: number, quoted: number, declined: number }
    accepted_id: number | null
  }
}

export interface ExchangeOfficeView {
  data: {
    organization: { slug: string, name: string }
    status: string
    request: {
      code: string
      currency: string
      amount: string
      office_side: 'buying' | 'selling'
      preferred_city: string | null
      notes: string | null
      expires_at: string | null
    }
    your_posted_rate: string | null
    your_offer: ExchangeOffer
  }
  meta: { is_open: boolean, seconds_left: number }
}

export interface AutoInsuranceOptions {
  data: {
    contract_terms: number[]
    insurers: Array<{ slug: string, name: string }>
  }
  meta: { pricing_available: boolean }
}

export interface AutoInsuranceQuote {
  id: number
  organization: { slug: string, name: string }
  status: 'quoted' | 'declined'
  premium_amount: string | null
  premium_currency: string | null
  policy_term_months: number | null
  coverage_summary: string | null
  is_interested: boolean
}

export interface AutoInsuranceResult {
  id: number
  vehicle_plate: string
  contract_term_months: number
  created_at: string | null
  quotes: AutoInsuranceQuote[]
  /** Insurers that would not price this - kept visible rather than dropped. */
  declined: Array<{ organization: { slug: string, name: string } }>
  cheapest: string | null
}

export type MortgageRateBasis = 'apr' | 'nominal' | 'none'

/**
 * Why a row looks the way it does. Rendered as chips so a reader can see what
 * a figure rests on rather than trusting a bare number.
 */
export type MortgageBadge =
  | 'rate_only'
  | 'rate_varies'
  | 'floating'
  | 'subsidy'
  | 'promo'
  | 'promo_expired'
  | 'stale'

export interface RankedMortgage {
  organization: { slug: string, name: string }
  currency: string
  category: string
  rate_type: string
  /** The rate this was ranked on. */
  effective_rate: string | null
  rate_basis: MortgageRateBasis
  nominal_rate_min: string | null
  nominal_rate_max: string | null
  apr_min: string | null
  apr_max: string | null
  monthly_payment: string | null
  total_cost: string | null
  term_min_months: number | null
  term_max_months: number | null
  min_down_payment_percent: string | null
  min_amount: string | null
  max_amount: string | null
  badges: MortgageBadge[]
  source_url: string | null
  source_tier: string | null
  promo_ends_at: string | null
  scraped_at: string | null
}

export interface MortgageScenario {
  amount: number
  term_months: number
  down_payment_percent: number | null
  currency: string
  category: string
}

export interface MortgageBenchmark {
  offers: number
  organizations: number
  average_rate: string | null
  lowest_rate: string | null
  as_of: string | null
  /** What the average is an average of, so a client can label it honestly. */
  basis: string
}

export interface MortgageComparison {
  data: RankedMortgage[]
  meta: {
    scenario: MortgageScenario
    loan_amount: number
    ranked_count: number
    incomplete_count: number
    ineligible_count: number
    benchmark: MortgageBenchmark
    cohorts: Array<{ currency: string, category: string, offers: number }>
  }
}

export interface MortgageMarket {
  data: {
    benchmark: MortgageBenchmark
    overview: Array<{
      currency: string
      category: string
      offers: number
      organizations: number
      average_rate: string
      lowest_rate: string
    }>
  }
  meta: { default_scenario: MortgageScenario }
}

export interface BankCategory {
  slug: string
  has_data: boolean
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

export interface AuthUser {
  name: string
  email: string
  role: 'ADMIN' | 'ORGANIZATION' | 'CUSTOMER' | 'WRITER'
  locale: string | null
  avatar_url: string | null
  initials: string
  email_verified: boolean
}
