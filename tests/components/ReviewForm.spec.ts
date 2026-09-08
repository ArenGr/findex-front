import { describe, expect, it, vi, beforeEach } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ReviewForm from '~/components/organizations/ReviewForm.vue'
import { FindexApiError } from '~/composables/useApi'

/**
 * The form's job is to collect input and to show whatever the API says about
 * it. It deliberately does not validate anything itself - the API is the
 * authority on what is valid, and a second copy of those rules here is how the
 * two drift apart.
 */

/*
 * A fresh mock for every test, reached through a stable indirection.
 *
 * Reusing one vi.fn() across tests made Vitest report a caught rejection as an
 * unhandled one: once a mock had been given a resolving implementation, the
 * rejected promise a later test returned from it was tracked without a
 * handler. A new mock per test has no such history.
 */
let post = vi.fn()

/**
 * Let the submit handler's promise chain finish before asserting.
 *
 * A microtask flush is not enough here: the component awaits the API call,
 * then sets state in a `finally`, and Vitest checks for unhandled rejections
 * between macrotasks - so a rejection that is caught one tick later still gets
 * reported unless the test yields the task first.
 */
const settled = () => new Promise(resolve => setTimeout(resolve, 30))

mockNuxtImport('useApi', () => () => ({
  post: (...args: unknown[]) => post(...args),
  get: vi.fn(),
  client: vi.fn(),
}))

const props = {
  organizationSlug: 'a-bank',
  branchOptions: [{ id: 1, name: 'Head office' }],
}

function review(overrides = {}) {
  return {
    id: 1,
    author: 'Aram',
    rating: 5,
    comment: 'Fast service and the rate matched.',
    branch: null,
    created_at: '2026-09-09T10:00:00Z',
    reply: null,
    ...overrides,
  }
}

describe('ReviewForm', () => {
  beforeEach(() => { post = vi.fn() })

  it('sends what the visitor filled in', async () => {
    post.mockResolvedValue({ data: review() })

    const c = await mountSuspended(ReviewForm, { props })

    await c.find('textarea').setValue('Fast service and the rate matched.')
    await c.findAll('input[type="text"]')[0]!.setValue('Aram')
    await c.find('form').trigger('submit')

    expect(post).toHaveBeenCalledWith('/organizations/a-bank/reviews', expect.objectContaining({
      rating: 5,
      comment: 'Fast service and the rate matched.',
      guest_name: 'Aram',
    }))
  })

  it('lets the visitor pick a rating', async () => {
    post.mockResolvedValue({ data: review({ rating: 3 }) })

    const c = await mountSuspended(ReviewForm, { props })

    await c.findAll('fieldset button')[2]!.trigger('click')
    await c.find('textarea').setValue('It was fine, nothing special.')
    await c.find('form').trigger('submit')

    expect(post).toHaveBeenCalledWith('/organizations/a-bank/reviews', expect.objectContaining({ rating: 3 }))
  })

  /** The API is the authority; the form paints what it says, per field. */
  it('paints a validation error next to the field it belongs to', async () => {
    // mockImplementation, not mockRejectedValue: the latter builds the
    // rejected promise at setup time, so Node flags it as unhandled before
    // the component has had a chance to call the mock at all.
    post.mockImplementation(() => Promise.reject(new FindexApiError({
      message: 'The given data was invalid.',
      code: 'HTTP_422',
      status: 422,
      errors: { comment: ['Tell people a little more - at least 10 characters.'] },
    })))

    const c = await mountSuspended(ReviewForm, { props })

    await c.find('textarea').setValue('ok')
    await c.find('form').trigger('submit')
    await settled()

    expect(c.text()).toContain('at least 10 characters')
  })

  it('reports a server failure without blaming the visitor', async () => {
    post.mockImplementation(() => Promise.reject(new FindexApiError({
      message: 'Something went wrong on our side.',
      code: 'HTTP_500',
      status: 500,
    })))

    const c = await mountSuspended(ReviewForm, { props })

    await c.find('textarea').setValue('A perfectly reasonable review.')
    await c.find('form').trigger('submit')
    await settled()

    expect(c.text()).toContain('Something went wrong on our side.')
  })

  it('confirms and clears once the review is posted', async () => {
    post.mockResolvedValue({ data: review() })

    const c = await mountSuspended(ReviewForm, { props })

    await c.find('textarea').setValue('Fast service and the rate matched.')
    await c.find('form').trigger('submit')
    await settled()

    expect(c.emitted('submitted')).toBeTruthy()
    expect(c.text()).toContain('Thank you')
    expect((c.find('textarea').element as HTMLTextAreaElement).value).toBe('')
  })

  /**
   * The honeypot has to be reachable by something filling every field, and
   * invisible to everyone else - including a screen reader.
   */
  it('hides the honeypot from people and from assistive technology', async () => {
    const c = await mountSuspended(ReviewForm, { props })

    const trap = c.find('[aria-hidden="true"] input')
    expect(trap.exists()).toBe(true)
    expect(trap.attributes('tabindex')).toBe('-1')
    expect(trap.attributes('autocomplete')).toBe('off')
  })

  it('offers the branches when there are any, and nothing when there are none', async () => {
    const withBranches = await mountSuspended(ReviewForm, { props })
    expect(withBranches.find('select').exists()).toBe(true)
    expect(withBranches.text()).toContain('Head office')

    const without = await mountSuspended(ReviewForm, {
      props: { ...props, branchOptions: [] },
    })
    expect(without.find('select').exists()).toBe(false)
  })
})
