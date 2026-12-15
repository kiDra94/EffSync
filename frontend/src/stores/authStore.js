import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/authService'
import { refreshSession } from '@/api/httpClient'
import router from '@/router'
import { useSocket } from './useSocket'
import { useSettingsStore } from './settingsStore'
import { useSearchStore } from './searchStore'
import { useAvatarStore } from './entities/avatarStore'
import { forgetLegacySession } from '@/utils/legacySession'

/**
 * The session: the access token in memory, the signed-in user and their role,
 * sign-in with two-factor, restoring the session from the refresh cookie, sign-
 * out, and the own profile and picture.
 */
export const useAuthStore = defineStore('auth', () => {
    // #174 SR12 (L8): an old version's tokens don't stay in localStorage
    forgetLegacySession()
    // #149: the session lives in memory only; after a page load the httpOnly
    // refresh cookie brings it back (restoreSession)
    const token = ref(null)
    const userId = ref(null)
    const userRole = ref(null)
    const userDetails = ref(null)
    // the URL of the own profile picture, null without one (M27)
    const profilePicture = ref(null)
    let pictureLoaded = false
    const { connect, disconnect } = useSocket();

    const isAuthenticated = computed(() => !!token.value)
    const isAdmin = computed(() => ['admin', 'superuser'].includes(userRole.value))
    const isDevMode = import.meta.env.VITE_DEV_MODE === 'true';

    function initDevMode() {
        if (isDevMode) {
            token.value = import.meta.env.VITE_DEV_TOKEN
            userId.value = 1
            userRole.value = import.meta.env.VITE_DEV_ROLE
            userDetails.value = {
                id: 1,
                username: import.meta.env.VITE_DEV_USERNAME || 'devuser',
                role: import.meta.env.VITE_DEV_ROLE || 'admin'
            }
            connect(token.value);
        }
    }

    async function login(credentials) {
        try {
            if (isDevMode && credentials.identifier === import.meta.env.VITE_DEV_USERNAME) {
                initDevMode()
                console.log('Dev mode login successful:')
                return { token: token.value, user: userDetails.value }
            }

            const response = await authApi.login(credentials)
            const data = response.data;
            // UC-01b (M32): with 2FA on, the session waits for the code
            if (data.two_factor_required) {
                return { twoFactorRequired: true, challengeToken: data.challenge_token }
            }
            await startSession(data)
            return response.data
        } catch (error) {
            console.error('Login failed:', error)
            throw error
        }
    }

    // the login's second step (M32): the code turns the challenge into tokens
    async function completeTwoFactorLogin(challengeToken, code) {
        const response = await authApi.verifyTwoFactor({ challenge_token: challengeToken, code })
        await startSession(response.data)
        return response.data
    }

    let restoring = null

    /**
     * #149: after a page load (a reload, the Google sign-in's redirect) the
     * access token comes from the httpOnly refresh cookie. Once per page
     * load, shared by parallel callers (the router guard, the callback view).
     * Without a valid cookie the user stays signed out; the guard then loads
     * the user (loadUser).
     */
    function restoreSession() {
        if (!restoring) {
            restoring = (async () => {
                if (isDevMode || token.value) return
                try {
                    token.value = await refreshSession()
                } catch (error) {
                    // no cookie, or the server refused it: signed out. A network
                    // error, 429 or 500 ends nothing: the next navigation tries again
                    if (!error?.sessionEnded) {
                        restoring = null
                    }
                }
            })()
        }
        return restoring
    }

    // M32, #149 CK3: a 2FA user's Google challenge, from the callback to the
    // login page within one page load; memory only, read once
    let twoFactorChallenge = null
    function keepTwoFactorChallenge(challenge) {
        twoFactorChallenge = challenge
    }
    function takeTwoFactorChallenge() {
        const challenge = twoFactorChallenge
        twoFactorChallenge = null
        return challenge
    }

    // the password reset's token (decision Q9): held in memory for the
    // set-new-password request, never stored; it starts no session (M12)
    function useResetToken(resetToken) {
        token.value = resetToken
    }

    // M25 (decision Q19): the views reach these API calls through the store
    const requestPasswordReset = (email) => authApi.forgotPassword(email)
    const setNewPassword = (password) => authApi.setNewPassword(password)
    const getTwoFactorStatus = async () => (await authApi.getTwoFactorStatus()).data
    const setupTwoFactor = async () => (await authApi.setupTwoFactor()).data
    const enableTwoFactor = (code) => authApi.enableTwoFactor(code)
    // #165: the own sessions with their device; signing one out
    const listSessions = async () => (await authApi.listSessions()).data ?? []
    const revokeSession = (id) => authApi.revokeSession(id)

    // T47 (M27): the change ends all sessions; this one gets new tokens
    async function changePassword(currentPassword, newPassword) {
        const { data } = await authApi.changePassword({
            current_password: currentPassword,
            new_password: newPassword,
        })
        // the server set the new refresh cookie (#149)
        token.value = data.token
    }
    const disableTwoFactor = (code) => authApi.disableTwoFactor(code)

    // #147 FE16 (decisions K13, K17): the own names; the answer joins the
    // session's user (its role and token fields stay)
    async function updateOwnProfile(changes) {
        const { data } = await authApi.updateOwnProfile(changes)
        userDetails.value = { ...userDetails.value, ...data }
        return userDetails.value
    }

    // keeps the access token and the user of a finished login and connects;
    // the refresh token arrived as the httpOnly cookie (#149)
    async function startSession(data) {
        const newToken = data.token;
        const user = data.user || data;

        token.value = newToken
        // a Google challenge left over in this page load is void now (CK3 review)
        twoFactorChallenge = null
        userId.value = user.user_id ?? user.id ?? null
        userRole.value = user.role ? user.role.toLowerCase() : null
        userDetails.value = user

        console.log('✅ Stored userRole in authStore:', userRole.value)

        connect(data.token);
        // T68 (M25): the user's theme from the server, on every device
        await useSettingsStore().load();
        try {
            const searchStore = useSearchStore();
            await searchStore.ensureLoaded();
        } catch (e) {
            console.warn('SearchStore Fehler (nicht kritisch):', e.message);
        }
    }

    async function logout() {
        try {
            // T123 (M12): revokes only this session (its cookie, #149); other
            // devices stay signed in
            if (!isDevMode) {
                await authApi.logout()
            }
        } catch (error) {
            console.error('Logout failed:', error)
        } finally {
            disconnect();
            token.value = null
            userId.value = null
            userRole.value = null
            userDetails.value = null
            profilePicture.value = null
            pictureLoaded = false
            await router.push({ name: 'Login' })
            const searchStore = useSearchStore()
            searchStore.reset()
            // review M25: the next user in this browser starts with the default
            useSettingsStore().reset()
            useAvatarStore().reset()
        }
    }

    async function loadUser() {
        if (!token.value) { return }
        try {
            if (isDevMode) {
                console.log('Dev-Mode: loadUser() übersprungen')
                return
            }
            const response = await authApi.getUserProfile()
            // Adjust to the backend's response shape (often response.data or response.data.user)
            const user = response.data.user || response.data
            
            userId.value = user.user_id || user.id
            userRole.value = user.role ? user.role.toLowerCase() : null
            userDetails.value = user
            // the same answer names the picture: no second request (review M27)
            profilePicture.value = user.profile_picture ?? null
            pictureLoaded = true
            console.log('✅ Loaded userRole from profile:', userRole.value)
            connect(token.value);
        } catch (error) {
            console.error('Failed to load user profile:', error)
            await logout()
            throw error // Rethrow the error in case the UI needs to react
        }
    }

    /** The own profile picture, once per session (the header and the profile show it). */
    async function loadProfilePicture() {
        if (pictureLoaded || !token.value) return
        pictureLoaded = true
        try {
            const { data } = await authApi.getUserProfile()
            profilePicture.value = data?.profile_picture ?? null
        } catch (error) {
            // the initials stay; the next layout mount tries again
            pictureLoaded = false
            console.warn('Profilbild nicht geladen:', error?.message || error)
        }
    }

    async function uploadAvatar(file) {
        const { data } = await authApi.uploadAvatar(file)
        profilePicture.value = data.profile_picture
    }

    async function deleteAvatar() {
        await authApi.deleteAvatar()
        profilePicture.value = null
    }

    async function register(userData) {
        try {
            const response = await authApi.register(userData)
            return response.data
        } catch (error) {
            console.error('Registration failed:', error)
            throw error
        }
    }

    // #174 SR10: confirms the address of a registered account
    async function verifyEmail(token) {
        await authApi.verifyEmail(token)
    }

    if (isDevMode) {
        console.log('Dev mode aktiviert: Automatischer Login mit Dev-Token')
        initDevMode()
    }
    return {
        token,
        userId,
        userRole,
        userDetails,
        updateOwnProfile,
        profilePicture,
        loadProfilePicture,
        uploadAvatar,
        deleteAvatar,
        isAuthenticated,
        isAdmin,
        login,
        completeTwoFactorLogin,
        restoreSession,
        useResetToken,
        keepTwoFactorChallenge,
        takeTwoFactorChallenge,
        requestPasswordReset,
        setNewPassword,
        getTwoFactorStatus,
        setupTwoFactor,
        enableTwoFactor,
        changePassword,
        disableTwoFactor,
        listSessions,
        revokeSession,
        logout,
        loadUser,
        register,
        verifyEmail,
    }
})
