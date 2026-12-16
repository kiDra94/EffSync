import axios from 'axios';
import { API_URL } from '@/config/urls';

let authStore = null;

/**
 * Hands the client the auth store (main.js): its token goes on every request,
 * and a refresh updates it.
 */
export const setAuthStore = (store) => {
    authStore = store;
};

/** The access token in memory (#149): the auth store's, or null. */
export const currentToken = () => authStore?.token ?? null;

/**
 * The axios client of the API: the access token on every request, the refresh
 * cookie along, and on a 401 one refresh and a retry.
 */
export const apiClient = axios.create({
    baseURL: API_URL,
    // #149: the browser sends the httpOnly refresh cookie to /auth along
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor - adds the access token from memory
apiClient.interceptors.request.use(
    config => {
        const token = currentToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => { return Promise.reject(error) }
);

// Endpoints whose 401 means wrong input, not an expired session. The
// set-new-password request carries a reset token, never a session's token.
const NO_REFRESH_ENDPOINTS = [
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/logout',
    '/auth/set-new-password',
    // a wrong 2FA code (M32)
    '/auth/2fa/verify',
];

// One refresh for all requests of this page that hit a 401 at the same time (T51, M12)
let refreshing = null;

/**
 * Decision C3 (#149): all tabs share the cookie, and a refresh token works
 * once. The Web Lock lets one tab rotate it at a time; a tab waiting behind
 * it then sends the cookie the first one left. Without Web Locks, plainly.
 */
function withRefreshLock(run) {
    const locks = globalThis.navigator?.locks;
    return locks?.request ? locks.request('effsync-refresh', run) : run();
}

/**
 * Renews the access token through the httpOnly refresh cookie (#149) and
 * returns it. Rejects with `sessionEnded: true` when the server refused the
 * cookie (or there is none); any other rejection (network, 429, 500) leaves
 * the session alone. Used by the 401 handling, the page load (authStore) and
 * the WebSocket reconnect (socketAuth.js).
 */
export function refreshSession() {
    if (!refreshing) {
        refreshing = withRefreshLock(() => apiClient.post('/auth/refresh'))
            .then(({ data }) => {
                if (authStore) {
                    authStore.token = data.token;
                }
                return data.token;
            })
            .catch((error) => {
                if (error.response?.status === 401) {
                    error.sessionEnded = true;
                }
                throw error;
            })
            .finally(() => { refreshing = null; });
    }
    return refreshing;
}

// Response Interceptor
apiClient.interceptors.response.use(
    response => response,
    async error => {
        // 1. Rate Limiting (429)
        if (error.response?.status === 429) {
            console.error('Rate Limit erreicht');
            // #147 FE6: marked, so a view can show its own (translated) text;
            // #179: with the answer, whose `error` tells an account lock apart
            return Promise.reject(Object.assign(new Error('Zu viele Anfragen. Bitte warte kurz.'), { rateLimited: true, response: error.response }));
        }

        // 2. Unauthorized (401): refresh once and retry, log out if the session ended
        const request = error.config;
        if (error.response?.status === 401 && !NO_REFRESH_ENDPOINTS.includes(request?.url)) {
            if (!request.retriedAfterRefresh) {
                request.retriedAfterRefresh = true;
                // the request interceptor puts the current token on the retry
                const current = currentToken();
                if (current && request.headers.Authorization !== `Bearer ${current}`) {
                    // a refresh finished after this request went out
                    return apiClient(request);
                }
                try {
                    await refreshSession();
                    // a 401 on the retry ends in this interceptor again and logs out there
                    return apiClient(request);
                } catch (refreshError) {
                    if (!refreshError.sessionEnded) {
                        return Promise.reject(error);
                    }
                }
            }
            if (authStore) {
                await authStore.logout();
            }
        }

        return Promise.reject(error);
    }
);
