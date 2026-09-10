<template>
  <div class="flex min-h-dvh flex-col">
    <AppHeader />
    <VerifyEmailBanner />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />

    <!-- Pinned to the bottom once the visitor has something in their
         shortlist. Renders nothing until the list has been read from the
         browser - see useCompare. -->
    <CompareBar />
  </div>
</template>
