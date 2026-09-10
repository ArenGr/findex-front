/** Resolve the session once per server render, before any page reads it. */
export default defineNuxtPlugin(async () => {
  await useAuth().fetchUser()
})
