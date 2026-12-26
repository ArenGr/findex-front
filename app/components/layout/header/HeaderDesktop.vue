<script setup lang="ts">
const { navigationItems, isRouteActive } = useHeaderNavigation();
const { user, isSignedIn, logout } = useAuth();

const localePath = useLocalePath();

const userName = computed(() => user.value?.name ?? "");

const userInitials = computed(() =>
  userName.value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase(),
);

async function handleSignOut() {
  try {
    await logout();
  } catch (error) {
    console.error("Failed to sign out:", error);
  }
}
</script>

<template>
  <header class="hidden lg:block">
    <div
      class="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5"
    >
      <!-- Brand -->
      <AppLogo />

      <!-- Desktop navigation -->
      <HeaderDesktopNavigation :items="navigationItems" :is-route-active="isRouteActive" />

      <!-- Header actions -->
      <div class="flex items-center gap-5">
        <!-- Language switcher -->
        <HeaderLanguageSwitcher />

        <!-- Account menu -->
        <HeaderAccountMenu
          v-if="isSignedIn && user"
          :name="userName"
          :initials="userInitials"
          @sign-out="handleSignOut"
        />

        <!-- Auth actions -->
        <template v-else>
          <NuxtLink
            :to="localePath('/login')"
            class="text-sm text-ink transition-colors hover:text-primary"
          >
            {{ $t("auth.login_title") }}
          </NuxtLink>

          <NuxtLink
            :to="localePath('/register')"
            class="btn btn-secondary hidden sm:flex"
          >
            {{ $t("auth.register_title") }}
          </NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>
