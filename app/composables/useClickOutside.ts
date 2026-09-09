/**
 * Closes a menu when the next pointer press lands outside it.
 *
 * A tiny local implementation rather than a dependency: this is the only thing
 * the app needs from a utility library, and it has to be inert on the server,
 * where there is no document to listen to.
 *
 * pointerdown, not click: a click fires after the press completes, so a press
 * that starts outside the panel and finishes on it would leave the panel open,
 * and a press on a scrollbar would never close it at all.
 */
export function useClickOutside(
  element: Ref<HTMLElement | null>,
  onOutside: () => void,
) {
  if (import.meta.server) {
    return
  }

  const handle = (event: PointerEvent) => {
    const target = event.target
    if (element.value && target instanceof Node && !element.value.contains(target)) {
      onOutside()
    }
  }

  onMounted(() => document.addEventListener('pointerdown', handle))
  onBeforeUnmount(() => document.removeEventListener('pointerdown', handle))
}
