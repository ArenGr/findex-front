/**
 * The sitemap.
 *
 * The old site had none at all, which for a site whose value is a few hundred
 * indexable comparison pages was the largest single thing missing from its
 * SEO. Built at request time from the API rather than from a hard-coded list,
 * so a currency or an organization that appears in the data appears here
 * without anybody remembering to add it.
 *
 * Every URL is listed once per locale with the full alternates set, which is
 * how a multilingual sitemap tells a crawler these are translations of one
 * page rather than three competing ones.
 */
const LOCALES = ['hy', 'en', 'ru'] as const

/** Paths that exist regardless of what is in the database. */
const STATIC_PATHS = [
  '', '/rates', '/rates/history', '/organizations', '/banks', '/banks/all',
  '/travel-agencies', '/insurance/companies', '/articles', '/tourism',
  '/about', '/faq', '/help', '/contact', '/team', '/careers', '/news',
  '/terms', '/privacy', '/cookies',
]

interface Entry { path: string, changefreq: string, priority: string }

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const site = config.public.siteUrl
  const api = config.apiBaseUrl || config.public.apiBaseUrl

  const entries: Entry[] = STATIC_PATHS.map(path => ({
    path,
    changefreq: path === '' || path === '/rates' ? 'daily' : 'monthly',
    priority: path === '' ? '1.0' : path.startsWith('/rates') ? '0.9' : '0.6',
  }))

  /*
   * A sitemap that 500s is worse than one missing a section, so each source is
   * allowed to fail on its own. A crawler gets whatever could be gathered.
   */
  const collect = async <T>(path: string, map: (data: T) => Entry[]): Promise<Entry[]> => {
    try {
      return map(await $fetch<T>(`${api}${path}`))
    }
    catch {
      return []
    }
  }

  const [currencies, organizations, articles, categories] = await Promise.all([
    collect<{ data: Array<{ code: string }> }>('/currencies', d => d.data.map(c => ({
      path: `/rates/${c.code.toLowerCase()}`, changefreq: 'daily', priority: '0.9',
    }))),
    collect<{ data: Array<{ slug: string }> }>('/organizations?per_page=100', d => d.data.map(o => ({
      path: `/organizations/${o.slug}`, changefreq: 'weekly', priority: '0.7',
    }))),
    collect<{ data: Array<{ slug: string }> }>('/articles?limit=50', d => d.data.map(a => ({
      path: `/articles/${a.slug}`, changefreq: 'monthly', priority: '0.6',
    }))),
    collect<{ data: Array<{ slug: string }> }>('/banks/categories', d => d.data.map(c => ({
      path: `/banks/${c.slug}`, changefreq: 'weekly', priority: '0.7',
    }))),
  ])

  const all = [...entries, ...currencies, ...organizations, ...articles, ...categories]

  const urls = all.flatMap(entry => LOCALES.map(locale => `  <url>
    <loc>${site}/${locale}${entry.path}</loc>
${LOCALES.map(alt => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${site}/${alt}${entry.path}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${site}/hy${entry.path}"/>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`))

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`
})
