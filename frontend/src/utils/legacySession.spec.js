import { describe, it, expect, beforeEach } from 'vitest'
import { forgetLegacySession } from './legacySession'

// #174 SR12 (L8): the session of the versions before #149
describe('forgetLegacySession', () => {
  beforeEach(() => localStorage.clear())

  it('removes the old tokens and ids and leaves everything else', () => {
    for (const key of ['authToken', 'refreshToken', 'userId', 'userRole']) localStorage.setItem(key, 'old')
    localStorage.setItem('theme', 'dark')

    forgetLegacySession()

    expect(Object.keys({ ...localStorage })).toEqual(['theme'])
  })

  it('does nothing without a storage', () => {
    expect(() => forgetLegacySession(null)).not.toThrow()
  })
})
