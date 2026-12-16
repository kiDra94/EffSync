import { io } from 'socket.io-client';
import { WS_URL } from '@/config/urls';
import { ref } from 'vue';
import { socketAuth, reconnectWithFreshToken } from '@/api/socketAuth';

const socket = ref(null);
const isConnected = ref(false);

/**
 * The one WebSocket connection of the page, shared by all components: connect,
 * disconnect, listen and send.
 */
export function useSocket() {
    function connect(token) {
        if(socket.value?.connected) return;

        socket.value = io(WS_URL, {
            auth: socketAuth(token),
            transports: ['websocket'],
            autoConnect: true,
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 3000,
        });

        reconnectWithFreshToken(socket.value);

        socket.value.on('connect', () => {
            isConnected.value = true;
            console.log('WebSocket connected!');
        });

        socket.value.on('disconnect', (reason) => {
            isConnected.value = false;
            console.warn('WebSocket disconnected', reason);
        });

        socket.value.on('connect_error', (error) => {
            isConnected.value = false;
            console.error('WebSocket connection error', error.message);
        });
    }

    function disconnect() {
        socket.value?.disconnect();
        socket.value = null;
        isConnected.value = false;
    }

    function socket_on(event, callback) {
        socket.value?.on(event, callback);
    }

    function socket_off(event, callback) {
        socket.value?.off(event, callback);
    }

    function socket_emit(event, data) {
        socket.value?.emit(event, data);
    }

    /**
     * #147 FE12 review: an event with the server's acknowledgement; null when
     * none comes within the time (the message may still have arrived).
     */
    function socket_emit_ack(event, data, timeout = 8000) {
        return new Promise((resolve) => {
            if (!socket.value) return resolve(null);
            socket.value.timeout(timeout).emit(event, data, (error, ack) => resolve(error ? null : ack));
        });
    }

    return {
        socket,
        connect,
        isConnected,
        disconnect,
        socket_on,
        socket_off,
        socket_emit,
        socket_emit_ack,
    }
}