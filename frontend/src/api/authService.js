import { apiClient } from './httpClient.js';

/**
 * The /auth and /users/me routes: sign-in and out, registration, the profile,
 * the password, the sessions and two-factor sign-in.
 */
export const authApi = {
  login(credentials) {
    return apiClient.post('/auth/login', credentials)
  },

  // revokes this session: its refresh token travels in the httpOnly cookie (T123, M12, #149)
  logout() {
    return apiClient.post('/auth/logout')
  },

  getUserProfile() {
    return apiClient.get('/users/profile')
  },

  // the own profile picture (T47, decision Q8c, M27): image only, at most 1 MB
  uploadAvatar(file) {
    const form = new FormData()
    form.append('file', file)
    return apiClient.put('/users/me/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  deleteAvatar() {
    return apiClient.delete('/users/me/avatar')
  },

  register(userData) {
    // Expects: { email, password, username?, firstname?, lastname? }
    return apiClient.post('/auth/register', userData)
  },

  // #174 SR10: the token from the confirmation mail's link
  verifyEmail(token) {
    return apiClient.post('/auth/verify-email', { token })
  },
  
  // #165: the own active sessions, under /auth where the browser sends the
  // session cookie that marks "dieses Gerät" (SESSIONS_GOALS.md D1)
  listSessions() {
    return apiClient.get('/auth/sessions')
  },

  revokeSession(id) {
    return apiClient.delete(`/auth/sessions/${encodeURIComponent(id)}`)
  },

  // #147 FE16 (decisions K13, K17): the own first and last name
  updateOwnProfile(changes) {
    return apiClient.patch('/users/me', changes)
  },

  changePassword(data) {
    return apiClient.post('/auth/change-password', data)
  },

  forgotPassword(email) {
    return apiClient.post('/auth/forgot-password', { email })
  },

  setNewPassword(password) {
    return apiClient.post('/auth/set-new-password', { password })
  },

  // two-factor authentication (T31, UC-01b, M32)
  verifyTwoFactor({ challenge_token, code }) {
    return apiClient.post('/auth/2fa/verify', { challenge_token, code })
  },

  getTwoFactorStatus() {
    return apiClient.get('/auth/2fa')
  },

  setupTwoFactor() {
    return apiClient.post('/auth/2fa/setup')
  },

  enableTwoFactor(code) {
    return apiClient.post('/auth/2fa/enable', { code })
  },

  disableTwoFactor(code) {
    return apiClient.post('/auth/2fa/disable', { code })
  }
}