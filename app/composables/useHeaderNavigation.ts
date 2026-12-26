import type { NavigationItem, NavigationResponse } from "~/types/navigation";

export function useHeaderNavigation() {
  const { t } = useI18n();
  const localePath = useLocalePath();
  const route = useRoute();

  const { data } = useApiData<NavigationResponse>(
    "header-navigation",
    "/navigation",
  );

  const navigationItems = computed<NavigationItem[]>(() => {
    const items = data.value?.data ?? [];

    return [...items]
      .sort((a, b) => a.order - b.order)
      .map((item) => {
        const base = {
          ...item,
          label: t(item.label),
          url: localePath(item.url),
        };

        if (item.type === "link") {
          return base;
        }

        return {
          ...base,
          groups: item.groups
            .map((column) =>
              column
                .map((group) => ({
                  ...group,
                  label: group.label ? t(group.label) : undefined,
                  items: group.items.map((link) => ({
                    ...link,
                    label: t(link.label),
                    url: localePath(link.url),
                  })),
                }))
                .filter((group) => group.items.length > 0),
            )
            .filter((column) => column.length > 0),
        };
      })
      .filter((item) => item.type === "link" || item.groups.length > 0);
  });

  function isRouteActive(prefix: string): boolean {
    const normalizePath = (path: string) =>
      path.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";

    const currentPath = normalizePath(route.path);
    const normalizedPrefix = normalizePath(prefix);

    return normalizedPrefix === "/"
      ? currentPath === "/"
      : currentPath === normalizedPrefix ||
      currentPath.startsWith(`${normalizedPrefix}/`);
  }

  return {
    navigationItems,
    isRouteActive,
  };
}
