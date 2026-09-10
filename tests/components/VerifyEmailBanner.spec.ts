import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import VerifyEmailBanner from '~/components/layout/VerifyEmailBanner.vue'
import type { AuthUser } from '~/types/api'

const state = { user: ref<AuthUser | null>(null), resendVerification: vi.fn() }

mockNuxtImport('useAuth', () => () => ({
  user: state.user,
  isSignedIn: computed(() => state.user.value !== null),
  resendVerification: state.resendVerification,
}))

function account(verified: boolean): AuthUser {
  return {
    name: 'Aren', email: 'a@findex.am', role: 'CUSTOMER', locale: 'hy',
    avatar_url: null, initials: 'A', email_verified: verified,
  }
}

describe('VerifyEmailBanner', () => {
  it('says nothing to a guest', async () => {
    state.user.value = null

    expect((await mountSuspended(VerifyEmailBanner)).text()).toBe('')
  })

  it('says nothing to a confirmed account', async () => {
    state.user.value = account(true)

    expect((await mountSuspended(VerifyEmailBanner)).text()).toBe('')
  })

  it('offers a fresh link to an unconfirmed account, once', async () => {
    state.user.value = account(false)
    state.resendVerification = vi.fn(() => Promise.resolve())

    const c = await mountSuspended(VerifyEmailBanner)
    expect(c.find('button').exists()).toBe(true)

    await c.find('button').trigger('click')
    await new Promise(resolve => setTimeout(resolve))

    expect(state.resendVerification).toHaveBeenCalledOnce()
    // The button goes once it has been used, so it cannot be hammered.
    expect(c.find('button').exists()).toBe(false)
  })
})
