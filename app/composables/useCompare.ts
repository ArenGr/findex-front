import type { OrganizationRef } from "~/types/api";

const STORAGE_KEY = "findex.compareList";

/** Beyond three the columns are too narrow to read on a phone. */
export const COMPARE_MAX = 3;

/**
 * The comparison shortlist.
 *
 * Kept in the visitor's own browser rather than on the server: it is a scratch
 * list, it has to work for a guest with no account, and it has to survive
 * navigating between the directory, an organization's page and /compare. None
 * of that needs a round trip, and none of it is anybody else's business.
 *
 * `useState` rather than a module-level ref, so the list is per-request on the
 * server and does not leak from one visitor's render into the next. It starts
 * empty on the server - localStorage does not exist there - and is filled in
 * on mount, which is why nothing that depends on it may be part of the
 * indexed content of a page.
 */
export function useCompare() {
  const items = useState<OrganizationRef[]>("compare", () => []);
  const ready = useState<boolean>("compare-ready", () => false);

  function load() {
    if (!import.meta.client || ready.value) return;

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      items.value = stored ? JSON.parse(stored) : [];
    } catch {
      // A private window, cleared site data, or storage the browser refuses
      // to hand over. An empty shortlist is a perfectly good answer.
      items.value = [];
    }

    ready.value = true;
  }

  function persist() {
    if (!import.meta.client) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value));
    } catch {
      // Storage full or blocked. The list still works for this page view.
    }
  }

  const has = (slug: string) => items.value.some((item) => item.slug === slug);
  const atLimit = computed(() => items.value.length >= COMPARE_MAX);
  const canCompare = computed(() => items.value.length >= 2);

  function toggle(organization: OrganizationRef) {
    if (has(organization.slug)) {
      items.value = items.value.filter(
        (item) => item.slug !== organization.slug,
      );
    } else if (!atLimit.value) {
      // Only what the comparison bar needs to draw a chip and build a link -
      // not a whole organization payload sitting in localStorage going stale.
      items.value = [
        ...items.value,
        {
          slug: organization.slug,
          name: organization.name,
          type: organization.type,
        },
      ];
    }

    persist();
  }

  function remove(slug: string) {
    items.value = items.value.filter((item) => item.slug !== slug);
    persist();
  }

  function clear() {
    items.value = [];
    persist();
  }

  return {
    items,
    ready,
    load,
    has,
    toggle,
    remove,
    clear,
    atLimit,
    canCompare,
  };
}
