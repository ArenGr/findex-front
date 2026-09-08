import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ArticleBody from '~/components/articles/ArticleBody.vue'

describe('ArticleBody', () => {
  it('splits the body into paragraphs on blank lines', async () => {
    const c = await mountSuspended(ArticleBody, {
      props: { body: 'First paragraph.\n\nSecond paragraph.\n\nThird.' },
    })

    const paragraphs = c.findAll('p')
    expect(paragraphs).toHaveLength(3)
    expect(paragraphs[0]!.text()).toBe('First paragraph.')
    expect(paragraphs[2]!.text()).toBe('Third.')
  })

  /** A single newline is a line break inside a thought, not a new paragraph. */
  it('does not split on a single newline', async () => {
    const c = await mountSuspended(ArticleBody, {
      props: { body: 'One line\nand its continuation.\n\nA second paragraph.' },
    })

    expect(c.findAll('p')).toHaveLength(2)
  })

  it('ignores stray blank lines and trailing whitespace', async () => {
    const c = await mountSuspended(ArticleBody, {
      props: { body: '\n\n  First.  \n\n\n\n   \n\nSecond.\n\n\n' },
    })

    const paragraphs = c.findAll('p')
    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[0]!.text()).toBe('First.')
  })

  /**
   * The load-bearing test. An article body is plain text the whole way from
   * the writer's textarea to this component, and rendering it as markup would
   * turn the writer dashboard into an injection surface for the sake of
   * formatting nobody asked for.
   */
  it('renders markup in the body as text, never as markup', async () => {
    const c = await mountSuspended(ArticleBody, {
      props: { body: '<script>alert(1)</script>\n\n<b>bold</b> and <img src=x onerror=alert(2)>' },
    })

    // Asserted against the DOM, not against the HTML string: the escaped
    // text legitimately contains the characters "onerror", and searching the
    // serialised markup for them would fail on correct output. What matters
    // is that no element was created.
    expect(c.find('script').exists()).toBe(false)
    expect(c.find('img').exists()).toBe(false)
    expect(c.find('b').exists()).toBe(false)
    expect(c.findAll('p')).toHaveLength(2)

    // It is still shown - as the characters the writer typed.
    expect(c.text()).toContain('<script>alert(1)</script>')
    expect(c.text()).toContain('<b>bold</b>')
  })

  it('renders nothing for an empty body rather than an empty paragraph', async () => {
    const c = await mountSuspended(ArticleBody, { props: { body: '\n\n  \n\n' } })

    expect(c.findAll('p')).toHaveLength(0)
  })
})
