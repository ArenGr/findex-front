import { describe, expect, it, beforeEach } from 'vitest'
import { COMPARE_MAX, useCompare } from '~/composables/useCompare'
import type { OrganizationRef } from '~/types/api'

/**
 * The shortlist lives in the visitor's browser, so these cover the two things
 * that go wrong there: the limit, and storage that refuses to cooperate.
 */

function organization(slug: string): OrganizationRef {
  return { slug, name: slug.toUpperCase(), type: 'bank' }
}

describe('useCompare', () => {
  beforeEach(() => {
    localStorage.clear()
    // useState caches per key across tests in the same environment.
    clearNuxtState()
  })

  it('adds and removes an organization', () => {
    const compare = useCompare()
    compare.load()

    compare.toggle(organization('acba'))
    expect(compare.has('acba')).toBe(true)

    compare.toggle(organization('acba'))
    expect(compare.has('acba')).toBe(false)
  })

  it('stores only what the bar needs to draw a chip and build a link', () => {
    const compare = useCompare()
    compare.load()

    compare.toggle({ ...organization('acba'), name: 'ACBA Bank' } as OrganizationRef)

    expect(compare.items.value[0]).toEqual({ slug: 'acba', name: 'ACBA Bank', type: 'bank' })
  })

  it('stops at the limit rather than dropping the oldest', () => {
    const compare = useCompare()
    compare.load()

    for (const slug of ['a', 'b', 'c', 'd']) compare.toggle(organization(slug))

    expect(compare.items.value).toHaveLength(COMPARE_MAX)
    // The first three stay; the fourth was refused rather than evicting one.
    expect(compare.items.value.map(i => i.slug)).toEqual(['a', 'b', 'c'])
    expect(compare.atLimit.value).toBe(true)
  })

  it('needs two before there is anything to compare', () => {
    const compare = useCompare()
    compare.load()

    expect(compare.canCompare.value).toBe(false)
    compare.toggle(organization('a'))
    expect(compare.canCompare.value).toBe(false)
    compare.toggle(organization('b'))
    expect(compare.canCompare.value).toBe(true)
  })

  it('survives a reload', () => {
    const first = useCompare()
    first.load()
    first.toggle(organization('acba'))

    clearNuxtState()

    const second = useCompare()
    second.load()

    expect(second.items.value.map(i => i.slug)).toEqual(['acba'])
  })

  /**
   * A private window, cleared site data, or a browser set to block storage.
   * An empty shortlist is a perfectly good answer; a thrown error on every
   * page that renders the bar is not.
   */
  it('treats unreadable storage as an empty list', () => {
    localStorage.setItem('findex.compareList', 'not json at all')

    const compare = useCompare()
    expect(() => compare.load()).not.toThrow()
    expect(compare.items.value).toEqual([])
  })

  it('clears the whole list', () => {
    const compare = useCompare()
    compare.load()

    compare.toggle(organization('a'))
    compare.toggle(organization('b'))
    compare.clear()

    expect(compare.items.value).toEqual([])
    expect(localStorage.getItem('findex.compareList')).toBe('[]')
  })
})
