import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import HeroCarousel from '~/components/home/HeroCarousel.vue'

/**
 * The home page hero. Three things about it are load-bearing and none of them
 * are visible from the markup at a glance.
 */
describe('HeroCarousel', () => {
  it('lays every slide out from the first render, not just the active one', async () => {
    const c = await mountSuspended(HeroCarousel)

    // The old version cloaked the inactive slides until Alpine booted, so the
    // grid cell was sized to slide 1 and then jumped ~190px. Every slide has
    // to be in the DOM, sized, with only its opacity differing.
    const images = c.findAll('img')
    expect(images).toHaveLength(4)
    expect(images.every(img => img.attributes('width') === '775')).toBe(true)

    const slides = c.findAll('[inert], .opacity-100')
    expect(slides.length).toBeGreaterThanOrEqual(4)
  })

  /**
   * The page's one h1 is the first slide's heading. The other three say the
   * same kind of thing and would each be an h1 too if the template were
   * written the obvious way, which is three extra top-level headings on the
   * site's most-linked page.
   */
  it('gives the page exactly one h1', async () => {
    const c = await mountSuspended(HeroCarousel)

    expect(c.findAll('h1')).toHaveLength(1)
  })

  /** The other half of the test below: without the guard, it does rotate. */
  it('advances every six seconds', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({ matches: false }))

    const c = await mountSuspended(HeroCarousel)
    const first = c.findAll('.opacity-100')[0]?.find('img').attributes('src')

    vi.advanceTimersByTime(6_000)
    await c.vm.$nextTick()

    expect(c.findAll('.opacity-100')[0]?.find('img').attributes('src')).not.toBe(first)

    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('does not rotate for a visitor who asked for less motion', async () => {
    vi.useFakeTimers()
    const matchMedia = vi.fn(() => ({ matches: true }))
    vi.stubGlobal('matchMedia', matchMedia)

    const c = await mountSuspended(HeroCarousel)
    const first = c.find('img').attributes('src')

    vi.advanceTimersByTime(30_000)
    await c.vm.$nextTick()

    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
    expect(c.findAll('.opacity-100')[0]?.find('img').attributes('src')).toBe(first)

    vi.unstubAllGlobals()
    vi.useRealTimers()
  })
})
