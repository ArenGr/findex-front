/**
 * robots.txt.
 *
 * The old site shipped a bare "Disallow:" - everything crawlable, including
 * the private pages. A travel request or an exchange quote sits at a URL
 * scoped to one person, and while they are unguessable rather than secret,
 * there is no reason for a crawler to be walking them.
 *
 * Generated rather than static so it names the sitemap at whatever host the
 * site is actually running on.
 */
export default defineEventHandler((event) => {
  const site = useRuntimeConfig().public.siteUrl

  const body = [
    'User-agent: *',
    '',
    '# Scoped to one person, reachable only with a link they were sent.',
    'Disallow: /*/tourism/*',
    'Disallow: /*/exchange/*',
    'Disallow: /*/insurance/auto/*',
    '',
    '# A shortlist is one visitor\'s scratch list, different on every visit.',
    'Disallow: /*/compare',
    '',
    '# Accounts and dashboards.',
    'Disallow: /*/alerts',
    'Disallow: /*/login',
    'Disallow: /*/register',
    'Disallow: /*/verify-email',
    'Disallow: /*/account/',
    'Disallow: /*/org/',
    'Disallow: /*/writer/',
    '',
    `Sitemap: ${site}/sitemap.xml`,
    '',
  ].join('\n')

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')

  return body
})
