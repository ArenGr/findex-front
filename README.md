# findex-front — Findex website

The Nuxt frontend for Findex. It owns every page a visitor sees. It holds no
business rules: ranking, market leaders and which filters are worth offering all
arrive already decided from [`findex-back`](../findex-back).

## Running it

```bash
npm install --legacy-peer-deps
cp .env.example .env
npm run dev        # http://localhost:3000
```

The API must be running at the URL in `NUXT_PUBLIC_API_BASE_URL` — start it with
`php artisan serve` in `findex-api`.

> `--legacy-peer-deps` is needed on npm 10.9.x, whose peer resolver crashes on
> Nuxt 4.5's dependency graph (`Cannot read properties of null (reading
> 'edgesOut')`). Drop the flag once npm is upgraded.

## Layout

```
app/
  components/
    ui/        AppButton, AppCard, AppBadge
    layout/    AppHeader, AppFooter, AppContainer
    rates/     RateTable, BestRateCard
  composables/
    useApi.ts  the one way this app talks to the API
    useSeo.ts  one call sets every signal a public page owes a crawler
  pages/
  types/api.ts named after the domain, not after the pages
  utils/
i18n/locales/  hy, en, ru — ported from the old app's lang/ files
```

## The rules that matter

**Server-render everything public.** The old Blade site returned complete HTML
on first byte for every public page. That is the bar. A page that ships a
skeleton and fills it in on the client is a regression no amount of meta tags
makes up for. Rendering mode per route is decided in `nuxt.config.ts`, not left
to whatever a page happens to do.

The acceptance test for any migrated page:

```bash
curl -s http://localhost:3000/hy/rates/usd | grep -c 'Ameriabank'
```

If the content is not in that response, the page is not done.

**One API client.** Nothing builds its own URL. `useApi()` owns the base URL,
the credentials, the SSR cookie forwarding and the error contract.

**Locale prefixes stay.** `/hy/rates`, not `/rates`. The live site serves the
prefix today and dropping it would change the canonical URL of every indexed
Armenian page.

**Rates stay strings** until the moment they are painted. See `utils/format.ts`.

## Tests

```bash
npm test
```
