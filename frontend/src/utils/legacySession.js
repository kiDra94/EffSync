const LEGACY_KEYS = ['authToken', 'refreshToken', 'userId', 'userRole']

/**
 * #174 SR12 (L8): before #149 the session lay in localStorage, where any
 * script on the origin reads it. Browsers that last ran an old version
 * still hold an old access token and refresh token there; the app forgets
 * them at start. The session itself is in memory and in the httpOnly cookie.
 */
export function forgetLegacySession(storage = globalThis.localStorage) {
  if (!storage) return
  for (const key of LEGACY_KEYS) storage.removeItem(key)
}
