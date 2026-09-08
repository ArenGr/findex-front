/**
 * Reading structured copy out of the message files.
 *
 * A FAQ is a list of questions and a legal document is a list of sections, so
 * a lot of this site's copy is a list or an object rather than a flat key. Two
 * things make that awkward:
 *
 * - `t()` only resolves leaves, so it cannot hand back a list at all.
 * - `tm()` returns *compiled message nodes*, not strings, and `rt()` resolves
 *   one node. Passing `rt()` a key path - which reads perfectly plausibly -
 *   silently returns the path itself, so a page renders "faq.questions.0.title"
 *   where the question should be. That shipped, and this exists so it cannot
 *   again.
 *
 * Both helpers return plain strings, resolved for the current locale.
 */
export function useMessages() {
  const { tm, rt } = useI18n()

  const resolve = (node: unknown): string => rt(node as never)

  const flatten = (entry: unknown): Record<string, string> =>
    Object.fromEntries(
      Object.entries(entry as Record<string, unknown>).map(([key, value]) => [key, resolve(value)]),
    )

  /** A list of objects - faq.questions, legal.terms.sections, help.topics. */
  function list(key: string): ComputedRef<Array<Record<string, string>>> {
    return computed(() => {
      const messages = tm(key)

      return Array.isArray(messages) ? messages.map(flatten) : []
    })
  }

  /**
   * An object whose values are objects, keyed by name rather than by index -
   * about.values, about.how_it_works.steps. The key is kept, because the copy
   * sometimes uses it (a numbered step shows its own number).
   */
  function group(key: string, except: string[] = []): ComputedRef<Array<Record<string, string> & { key: string }>> {
    return computed(() => {
      const messages = tm(key) as Record<string, unknown>

      return Object.entries(messages ?? {})
        .filter(([name]) => !except.includes(name))
        .map(([name, entry]) => ({ key: name, ...flatten(entry) }))
    })
  }

  /** A flat object of strings - about.hero.pillars. */
  function values(key: string): ComputedRef<string[]> {
    return computed(() => Object.values((tm(key) as Record<string, unknown>) ?? {}).map(resolve))
  }

  return { list, group, values }
}
