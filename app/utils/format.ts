/**
 * Rate values arrive as exact decimal strings and should stay that way until
 * the moment they are painted. These helpers are the only place a rate becomes
 * a number, and they never hand one back.
 */

/** 367.0000 -> "367.00". Two places is what a rate board shows. */
export function formatRate(value: string | null | undefined, places = 2): string {
  if (value === null || value === undefined || value === '') return '—'

  const parsed = Number(value)
  if (Number.isNaN(parsed)) return '—'

  return parsed.toFixed(places)
}

/**
 * Every rate-shaped figure the API sends is a fixed-scale string, market
 * summaries included, so this is formatRate under another name. Kept as its
 * own export because the call sites read better for it.
 */
export function formatAverage(value: string | null | undefined, places = 2): string {
  return formatRate(value, places)
}

/**
 * An AMD total, grouped for reading: "365,000". Amounts on this site run to
 * hundreds of thousands, and an ungrouped run of digits is genuinely hard to
 * read at a glance.
 */
export function formatAmount(value: string | number | null | undefined, locale = 'en'): string {
  if (value === null || value === undefined || value === '') return '—'

  const parsed = Number(value)
  if (Number.isNaN(parsed)) return '—'

  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: parsed % 1 === 0 ? 0 : 2,
  }).format(parsed)
}

/** "1.2 km", or an empty string when the distance is unknown. */
export function formatDistance(km: number | null | undefined, locale = 'en'): string {
  if (km === null || km === undefined) return ''

  if (km < 1) {
    return `${Math.round(km * 1000)} m`
  }

  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(km)} km`
}

/**
 * "2 hours ago" in the visitor's language, from an ISO timestamp.
 * Returns an empty string for a missing timestamp rather than "just now" - an
 * unknown reading time is not a recent one.
 */
export function relativeTime(iso: string | null | undefined, locale: string): string {
  if (!iso) return ''

  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''

  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

  // Each step divides by the size of the previous unit, so `duration` is
  // always expressed in the unit currently under test.
  const divisions: Array<{ amount: number, unit: Intl.RelativeTimeFormatUnit }> = [
    { amount: 60, unit: 'second' },
    { amount: 60, unit: 'minute' },
    { amount: 24, unit: 'hour' },
    { amount: 7, unit: 'day' },
    { amount: 4.34524, unit: 'week' },
    { amount: 12, unit: 'month' },
    { amount: Number.POSITIVE_INFINITY, unit: 'year' },
  ]

  let duration = (then - Date.now()) / 1000

  for (const division of divisions) {
    if (Math.abs(duration) < division.amount) {
      return formatter.format(Math.round(duration), division.unit)
    }
    duration /= division.amount
  }

  return ''
}
