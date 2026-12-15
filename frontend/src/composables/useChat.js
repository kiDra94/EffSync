import { useSocket } from '@/stores/useSocket';
import { useChatStore } from '@/stores/entities/chatStore';
import { sendMessageRest } from '@/api/chat';
import { useAuthStore } from '@/stores/authStore';

/**
 * The chat's socket and store together: connect with the access token, join
 * rooms, and send, edit and delete messages.
 */
export const useChat = () => {
    const chatStore = useChatStore();
    const { socket, isConnected, connect: socketConnect, disconnect: socketDisconnect, socket_on, socket_off, socket_emit, socket_emit_ack } = useSocket();

    const connect = () => {
        // #149: the access token lives in the auth store, not in storage
        socketConnect(useAuthStore().token);

        socket_off('chat:new');
        socket_on('chat:new', (message) => {
            if (!message.users) {
                const room = chatStore.rooms.find(r =>
                    (r.room_id ?? r.id) === (message.room_id ?? message.roomId)
                );
                const member = room?.chat_room_users?.find(u => u.user_id === message.user_id);
                if (member?.users) message.users = member.users;
            }
            chatStore.addIncomingMessage(message);
        });

        socket_off('chat:edited');
        socket_on('chat:edited', (message) => {
            if (!message.users) {
                const room = chatStore.rooms.find(r =>
                    (r.room_id ?? r.id) === (message.room_id ?? message.roomId)
                );
                const member = room?.chat_room_users?.find(u => u.user_id === message.user_id);
                if (member?.users) message.users = member.users;
            }
            chatStore.updateMessageInStore(message);
        });

        socket_off('chat:deleted');
        socket_on('chat:deleted', ({ messageId }) => {
            chatStore.removeMessageFromStore(messageId);
        });

        socket_off('chat:typing');
        socket_on('chat:typing', ({ roomId, userId, username }) => {
            chatStore.setUserTyping(roomId, userId, username);
        });

        socket_off('room:new');
        // M21: someone added this user to a room (a DM, a task or class
        // chat); the server already put the sockets into it, so the list is
        // refreshed without switching away from the open conversation
        socket_on('room:new', async () => {
            await chatStore.getRooms();
        });

        socket_off('room:read');
        // #160 (P3): the other person of a direct chat has read up to a message
        socket_on('room:read', (read) => chatStore.applyRead(read));

        socket_off('delete:room');
        socket_on('delete:room', ({ roomId }) => {
            chatStore.removeRoomFromStore(roomId);
        });

        socket_off('error');
        socket_on('error', (errorPayload) => {
            console.error('Chat WebSocket Error:', errorPayload.message);
        });
    };

    const joinRoom = (roomId) => socket_emit('join:room', roomId);
    const leaveRoom = (roomId) => socket_emit('leave:room', roomId);
    const editMessage = (messageId, newText) => socket_emit('chat:edit', { messageId, message: newText });
    const deleteMessage = (messageId) => socket_emit('chat:delete', { messageId });
    const sendTyping = (roomId) => socket_emit('chat:typing', { roomId });
    const deleteRoom = (roomId) => socket_emit('delete:room', { roomId }); 

    // #147 FE12 (decision K12): an attachment as file_path "document:<id>"
    const sendMessage = async (roomId, message, filePath = null) => {
        if (socket.value?.connected) {
            // the server acknowledges (FE12 review): a refusal reaches the
            // composer; without an answer in time the message counts as sent
            const ack = await socket_emit_ack('chat:send', filePath ? { roomId, message, file_path: filePath } : { roomId, message });
            return ack?.ok !== false;
        }
        try {
            await sendMessageRest(roomId, message, filePath);
            await chatStore.selectRoom(roomId);
            return true;
        } catch (error) {
            console.error('Nachricht senden fehlgeschlagen:', error);
            return false;
        }
    };

    return {
        isConnected,
        connect,
        disconnect: socketDisconnect,
        joinRoom,
        leaveRoom,
        sendMessage,
        editMessage,
        deleteMessage,
        deleteRoom,
        sendTyping,
    };
};