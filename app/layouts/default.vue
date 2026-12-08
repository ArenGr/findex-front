<template>
  <div class="flex min-h-dvh flex-col">
    <AppHeader />
    <VerifyEmailBanner />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />
    <CompareBar />
  </div>
</template>
