import { describe, it, expect, vi } from 'vitest'
import { takeTokenFromHash, takeTokensFromHash } from './tokenFromHash'

// decision Q9 (M9): the token arrives in the URL fragment; it is removed through
// the router, so vue-router doesn't write it back into the history on the next push
describe('takeTokenFromHash', () => {
  it('returns the token and replaces the route without the fragment', async () => {
    const router = { replace: vi.fn().mockResolvedValue(undefined) }
    const route = { path: '/auth-callback', query: {}, hash: '#token=a.b.c' }

    await expect(takeTokenFromHash(route, router)).resolves.toBe('a.b.c')
    expect(router.replace).toHaveBeenCalledWith({ path: '/auth-callback', query: {}, hash: '' })
  })

  it('returns null and leaves the route alone without a fragment', async () => {
    const router = { replace: vi.fn() }

    await expect(takeTokenFromHash({ path: '/x', query: {}, hash: '' }, router)).resolves.toBeNull()
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('ignores a token in the query string', async () => {
    const router = { replace: vi.fn() }

    await expect(
      takeTokenFromHash({ path: '/x', query: { token: 'q' }, hash: '' }, router),
    ).resolves.toBeNull()
  })

  // #149: a refresh token never travels in a URL; one in an old link is
  // removed with the fragment and never read
  it('never reads a refresh token, and removes it with the fragment', async () => {
    const router = { replace: vi.fn().mockResolvedValue(undefined) }
    const route = { path: '/auth-callback', query: {}, hash: '#token=a.b.c&refreshToken=r-1' }

    await expect(takeTokensFromHash(route, router)).resolves.toEqual({
      token: 'a.b.c',
      challenge: null,
      via: null,
    })
    expect(router.replace).toHaveBeenCalledTimes(1)
  })

  // M32: a 2FA user's Google sign-in carries a challenge instead
  it('returns the 2FA challenge and no tokens', async () => {
    const router = { replace: vi.fn().mockResolvedValue(undefined) }
    const route = { path: '/auth-callback', query: {}, hash: '#challenge=c.h.j' }

    await expect(takeTokensFromHash(route, router)).resolves.toEqual({
      token: null,
      challenge: 'c.h.j',
      via: null,
    })
  })

  // #179 (D3): the Google reset callback says where the link comes from
  it('returns which way a reset link came, and removes it with the fragment', async () => {
    const router = { replace: vi.fn().mockResolvedValue(undefined) }
    const route = { path: '/reset-password', query: {}, hash: '#token=r.e.s&via=google' }

    await expect(takeTokensFromHash(route, router)).resolves.toEqual({
      token: 'r.e.s',
      challenge: null,
      via: 'google',
    })
    expect(router.replace).toHaveBeenCalledWith({ path: '/reset-password', query: {}, hash: '' })
  })
})
