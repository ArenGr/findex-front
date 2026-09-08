import { describe, expect, it, vi, beforeEach } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import TravelWizard from '~/components/travel/TravelWizard.vue'
import { FindexApiError } from '~/composables/useApi'
import type { TravelOptions } from '~/types/api'

/*
 * A fresh mock per test, reached through a stable indirection - a shared
 * vi.fn() makes Vitest report a caught rejection as an unhandled one once the
 * mock has been given a resolving implementation.
 */
let post = vi.fn()

mockNuxtImport('useApi', () => () => ({
  post: (...args: unknown[]) => post(...args),
  get: vi.fn(),
  client: vi.fn(),
}))

const navigate = vi.fn()
mockNuxtImport('navigateTo', () => (...args: unknown[]) => navigate(...args))

const options: TravelOptions = {
  data: {
    countries: [
      { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', is_served: true },
      { code: 'GE', name: 'Georgia', flag: '🇬🇪', is_served: true },
      { code: 'JP', name: 'Japan', flag: '🇯🇵', is_served: false },
    ],
    featured_destinations: ['AE', 'GE', 'JP'],
    served_destinations: ['AE', 'GE'],
    flight_preferences: ['included', 'not_needed', 'flexible'],
    hotel_preferences: ['any', '3', '4', '5'],
    meal_preferences: ['any', 'breakfast', 'half_board', 'full_board', 'all_inclusive'],
    priorities: ['lowest_price', 'best_value', 'better_hotel', 'direct_flight', 'good_location', 'all_inclusive'],
    date_flexibility: ['plus_3', 'plus_7', 'month'],
    budget_bands: [
      { key: 'under_300k', min_amd: null, max_amd: 300000 },
      { key: '600k_1m', min_amd: 600000, max_amd: 1000000 },
    ],
    budget_currencies: ['AMD', 'USD', 'EUR', 'RUB'],
  },
  meta: {
    max_destinations: 5, max_priorities: 3, max_children: 8,
    max_child_age: 17, max_adults: 20, open_for_days: 14,
  },
}

const settled = () => new Promise(resolve => setTimeout(resolve, 0))

/** Fill step 1 well enough to leave it. */
async function completeStepOne(c: Awaited<ReturnType<typeof mountSuspended>>) {
  await c.findAll('button[aria-pressed]')[0]!.trigger('click')

  const dates = c.findAll('input[type="date"]')
  await dates[0]!.setValue('2099-01-10')
  await dates[1]!.setValue('2099-01-17')
}

const continueButton = (c: any) =>
  c.findAll('button').find((b: any) => b.text().includes('Continue'))

/**
 * Fill step 3.
 *
 * Selected by autocomplete rather than by position: the honeypot is also a
 * text input, deliberately indistinguishable from a real one to anything
 * filling fields blindly - which is exactly what an index-based selector does.
 */
async function fillContactStep(c: any) {
  await c.find('input[autocomplete="name"]').setValue('Aram')
  await c.find('input[autocomplete="email"]').setValue('aram@example.com')
  await c.find('input[type="checkbox"]').setValue(true)
  await nextTick()
}

describe('TravelWizard', () => {
  beforeEach(() => {
    post = vi.fn()
    navigate.mockReset()
  })

  /**
   * The load-bearing behaviour. One step is on screen at a time and the others
   * are not merely hidden - a hidden step is still tabbable and still read
   * aloud, and stacking all three is what made the old page a form pretending
   * to be a wizard.
   */
  it('shows one step at a time and removes the others from the document', async () => {
    const c = await mountSuspended(TravelWizard, { props: { options } })

    expect(c.text()).toContain('Where to')
    expect(c.text()).not.toContain('What matters most')
    expect(c.text()).not.toContain('Your email')

    await completeStepOne(c)
    await continueButton(c)!.trigger('click')

    expect(c.text()).not.toContain('Where to')
    expect(c.text()).toContain('What matters most')
  })

  it('will not leave a step whose required answers are missing', async () => {
    const c = await mountSuspended(TravelWizard, { props: { options } })

    expect(continueButton(c)!.attributes('disabled')).toBeDefined()

    await completeStepOne(c)

    expect(continueButton(c)!.attributes('disabled')).toBeUndefined()
  })

  /** Going back to change a date and forward again must lose nothing. */
  it('keeps every answer when moving between steps', async () => {
    const c = await mountSuspended(TravelWizard, { props: { options } })

    await completeStepOne(c)
    await continueButton(c)!.trigger('click')

    // Answer something on step 2.
    const priorities = c.findAll('button[aria-pressed]')
    await priorities[0]!.trigger('click')

    const back = c.findAll('button').find(b => b.text().includes('Back'))!
    await back.trigger('click')

    // Step 1's answers survived.
    expect((c.findAll('input[type="date"]')[0]!.element as HTMLInputElement).value).toBe('2099-01-10')

    await continueButton(c)!.trigger('click')

    // And so did step 2's.
    expect(c.findAll('button[aria-pressed="true"]').length).toBeGreaterThan(0)
  })

  /**
   * Said while they are choosing, not after three steps of typing.
   */
  it('warns immediately when a chosen destination has nobody serving it', async () => {
    const c = await mountSuspended(TravelWizard, { props: { options } })

    expect(c.text()).not.toContain('No agency is currently taking requests')

    // Japan - present in the picker, but served by nobody.
    const japan = c.findAll('button[aria-pressed]').find(b => b.text().includes('Japan'))!
    await japan.trigger('click')

    expect(c.text()).toContain('No agency is currently taking requests')
  })

  it('caps the priorities a traveller can pick', async () => {
    const c = await mountSuspended(TravelWizard, { props: { options } })

    await completeStepOne(c)
    await continueButton(c)!.trigger('click')

    const priorities = () => c.findAll('button[aria-pressed]')
    for (const index of [0, 1, 2]) await priorities()[index]!.trigger('click')

    expect(c.findAll('button[aria-pressed="true"]')).toHaveLength(3)
    // A fourth is offered but refused, rather than silently swapping one out.
    expect(priorities()[3]!.attributes('disabled')).toBeDefined()
  })

  it('gives every child an age box, and takes them away again', async () => {
    const c = await mountSuspended(TravelWizard, { props: { options } })

    const numbers = c.findAll('input[type="number"]')
    // adults, children
    await numbers[1]!.setValue(2)
    await nextTick()

    expect(c.text()).toContain('How old are they')
    expect(c.findAll('input[type="number"]').length).toBe(4)

    await c.findAll('input[type="number"]')[1]!.setValue(0)
    await nextTick()

    expect(c.text()).not.toContain('How old are they')
  })

  it('sends the trip and takes the traveller to their request', async () => {
    post.mockImplementation(() => Promise.resolve({
      data: { id: 42 },
      meta: { access_token: 'secret-token', duplicate: false, partners_contacted: 3 },
    }))

    const c = await mountSuspended(TravelWizard, { props: { options } })

    await completeStepOne(c)
    await continueButton(c)!.trigger('click')
    await continueButton(c)!.trigger('click')

    await fillContactStep(c)

    await c.find('form').trigger('submit')
    await settled()

    expect(post).toHaveBeenCalledWith('/travel/requests', expect.objectContaining({
      destination_countries: ['AE'],
      check_in: '2099-01-10',
      guest_name: 'Aram',
      consent: true,
    }))

    // The token goes in the link, which is how a guest gets back to it.
    expect(navigate).toHaveBeenCalledWith(expect.stringContaining('/tourism/42?token=secret-token'))
  })

  /**
   * An error against a field on step 1 must take them back to step 1 - showing
   * it against something they cannot see is a dead end.
   */
  it('returns to the step a rejected field lives on', async () => {
    post.mockImplementation(() => Promise.reject(new FindexApiError({
      message: 'The given data was invalid.',
      code: 'HTTP_422',
      status: 422,
      errors: { check_in: ['The check in field must be a date after or equal to today.'] },
    })))

    const c = await mountSuspended(TravelWizard, { props: { options } })

    await completeStepOne(c)
    await continueButton(c)!.trigger('click')
    await continueButton(c)!.trigger('click')

    await fillContactStep(c)

    await c.find('form').trigger('submit')
    await settled()

    expect(c.text()).toContain('Where to')
    expect(c.text()).toContain('must be a date after or equal to today')
  })

  it('reports a refusal the traveller cannot fix by editing a field', async () => {
    post.mockImplementation(() => Promise.reject(new FindexApiError({
      message: 'No agency is currently taking requests for this trip.',
      code: 'NO_PARTNERS_FOR_DESTINATION',
      status: 422,
    })))

    const c = await mountSuspended(TravelWizard, { props: { options } })

    await completeStepOne(c)
    await continueButton(c)!.trigger('click')
    await continueButton(c)!.trigger('click')

    await fillContactStep(c)

    await c.find('form').trigger('submit')
    await settled()

    expect(c.text()).toContain('No agency is currently taking requests')
  })

  it('hides the honeypot from people and from assistive technology', async () => {
    const c = await mountSuspended(TravelWizard, { props: { options } })

    await completeStepOne(c)
    await continueButton(c)!.trigger('click')
    await continueButton(c)!.trigger('click')

    const trap = c.find('[aria-hidden="true"] input')
    expect(trap.exists()).toBe(true)
    expect(trap.attributes('tabindex')).toBe('-1')
  })
})
