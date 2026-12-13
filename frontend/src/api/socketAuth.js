import { currentToken, refreshSession } from './httpClient';

/**
 * Socket.io `auth` option that reads the access token at every (re)connect:
 * it is renewed every 15 minutes (T51, M12) and lives in memory (#149).
 * `fallback` is the token the connection was opened with.
 */
export function socketAuth(fallback = null) {
    return (send) => send({ token: currentToken() || fallback });
}

const RETRY_INTERVAL_MS = 60 * 1000;

/**
 * The gateway accepts a token of an active session at the handshake and drops
 * the connection when that token expires or the session ends: sign-out, a
 * password change, 2FA turned on (#174 SR6, "io server disconnect").
 * socket.io doesn't reconnect after that by itself. Refresh the session and
 * connect again, at most once a minute so a refused token can't loop; a
 * session that ended can't be refreshed, so its socket stays closed.
 */
export function reconnectWithFreshToken(socket) {
    let lastAttempt = -Infinity;
    socket.on('disconnect', async (reason) => {
        if (reason !== 'io server disconnect' || Date.now() - lastAttempt < RETRY_INTERVAL_MS) {
            return;
        }
        lastAttempt = Date.now();
        try {
            await refreshSession();
            socket.connect();
        } catch {
            // the session ended: the next API request logs out
        }
    });
}
