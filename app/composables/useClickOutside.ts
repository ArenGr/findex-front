/**
 * Closes a menu when the next pointer press lands outside it. pointerdown,
 * not click, so a press starting outside still closes it.
 */
export function useClickOutside(
  element: Ref<HTMLElement | null>,
  onOutside: () => void,
) {
  if (import.meta.server) {
    return;
  }

  const handle = (event: PointerEvent) => {
    const target = event.target;
    if (
      element.value &&
      target instanceof Node &&
      !element.value.contains(target)
    ) {
      onOutside();
    }
  };

  onMounted(() => document.addEventListener("pointerdown", handle));
  onBeforeUnmount(() => document.removeEventListener("pointerdown", handle));
}
