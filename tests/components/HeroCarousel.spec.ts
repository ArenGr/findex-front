import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import HeroCarousel from '~/components/home/HeroCarousel.vue'

/** The home page hero. */
describe('HeroCarousel', () => {
  it('lays every slide out from the first render, not just the active one', async () => {
    const c = await mountSuspended(HeroCarousel)

    // Every slide must be in the DOM and sized, or the cell jumps on boot.
    const images = c.findAll('img')
    expect(images).toHaveLength(4)
    expect(images.every(img => img.attributes('width') === '775')).toBe(true)

    const slides = c.findAll('[inert], .opacity-100')
    expect(slides.length).toBeGreaterThanOrEqual(4)
  })

  /** Only the first slide's heading is an h1; the rest are paragraphs. */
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
