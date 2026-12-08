import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import {
    fetchRooms,
    fetchMessages,
    editMessage,
    deleteMessage,
    fetchAllUsers,
    createRoom as createRoomApi,
    addMember,
    openDirectChat,
    openTaskChat as openTaskChatApi,
    openClassChat as openClassChatApi,
} from '@/api/chat';

export const useChatStore = defineStore('chat', () => {
    const rooms = ref([]);
    const activeRoomId = ref(null);
    const messagesByRoom = ref({});
    const isLoadingRooms = ref(false);
    const isLoadingMessages = ref(false);
    const typingUsers = ref({});
    // #147 FE12 (decision K11): others' messages for rooms that aren't open,
    // counted in this browser session until the room is opened
    const unreadByRoom = ref({});
    const authStore = useAuthStore();

    const getRooms = async () => {
        isLoadingRooms.value = true;
        try {
            rooms.value = await fetchRooms();
        } finally {
            isLoadingRooms.value = false;
        }
    };

    // #147 follow-up: each member through POST /chat-rooms/:id/members, which
    // also tells them (room:new), awaited before the list reloads; the socket
    // invite before it didn't wait, so the header lacked the new members.
    // In parallel; a member who fails doesn't undo the room, the answer names
    // them (failedMemberIds) instead (follow-up review)
    const createRoom = async (roomData, memberIds = []) => {
        const room = await createRoomApi(roomData);
        const roomId = room.room_id ?? room.id;

        const results = await Promise.allSettled(memberIds.map((userId) => addMember(roomId, userId)));
        const failedMemberIds = memberIds.filter((_, index) => results[index].status === 'rejected');

        await getRooms();
        return { ...room, failedMemberIds };
    };

    // M21: one room per pair, task and class; the server finds or creates it
    // (ChatView loads the room list when it opens the room)
    const openDirect = (userId) => openDirectChat(userId);
    const openTaskChat = (taskId) => openTaskChatApi(taskId);
    const openClassChat = (classId) => openClassChatApi(classId);

    const getUsers = async () => {
        const response = await fetchAllUsers();
        return response;
    };

    const selectRoom = async (roomId) => {
        activeRoomId.value = roomId;
        const rest = { ...unreadByRoom.value };
        delete rest[roomId];
        unreadByRoom.value = rest;
        const room = rooms.value.find(r => (r.room_id ?? r.id) === roomId);
        if (!room?.chat_room_users?.length) {
            await getRooms();
        }
        await loadMessages(roomId);
    };


    const loadMessages = async (roomId) => {
        isLoadingMessages.value = true;
        try {
            messagesByRoom.value[roomId] = await fetchMessages(roomId);
        } finally {
            isLoadingMessages.value = false;
        }
    };

    const addIncomingMessage = (message) => {
        const roomId = message.room_id ?? message.roomId;
        if (!messagesByRoom.value[roomId]) {
            messagesByRoom.value[roomId] = [];
        }
        messagesByRoom.value[roomId].push(message);
        // K10: the room list shows it as the newest message
        const room = rooms.value.find((r) => (r.room_id ?? r.id) === roomId);
        if (room) room.chat_messages = [message];
        const own = Number(message.user_id ?? message.senderId) === Number(authStore.userId);
        if (roomId !== activeRoomId.value && !own) {
            unreadByRoom.value = { ...unreadByRoom.value, [roomId]: (unreadByRoom.value[roomId] ?? 0) + 1 };
        }
    };

    /** #147 FE12: back to the room list on phones; no room is open. */
    const closeRoom = () => {
        activeRoomId.value = null;
    };

    const updateMessageInStore = (updatedMessage) => {
        const roomId = updatedMessage.room_id ?? updatedMessage.roomId;
        const messages = messagesByRoom.value[roomId];
        if (!messages) return;
        const idx = messages.findIndex(
            (m) => (m.message_id ?? m.id) === (updatedMessage.message_id ?? updatedMessage.id)
        );
        if (idx !== -1) messages[idx] = { ...messages[idx], ...updatedMessage };
    };

    const removeMessageFromStore = (messageId) => {
        for (const roomId in messagesByRoom.value) {
            const messages = messagesByRoom.value[roomId];
            const idx = messages.findIndex((m) => (m.message_id ?? m.id) === messageId);
            if (idx !== -1) {
                messages.splice(idx, 1);
                break;
            }
        }
        // K10: a deleted newest message leaves the room list too (FE12 review)
        for (const room of rooms.value) {
            if ((room.chat_messages?.[0]?.message_id) !== messageId) continue;
            const loaded = messagesByRoom.value[room.room_id ?? room.id];
            room.chat_messages = loaded?.length ? [loaded[loaded.length - 1]] : [];
        }
    };

    const editMessageAction = async (messageId, content) => {
        await editMessage(messageId, content);
    };

    const deleteMessageAction = async (messageId) => {
        await deleteMessage(messageId);
        removeMessageFromStore(messageId);
    };

    const setUserTyping = (roomId, userId, username) => {
        if (!typingUsers.value[roomId]) {
            typingUsers.value[roomId] = {};
        }
        if (typingUsers.value[roomId][userId]?.timeout) {
            clearTimeout(typingUsers.value[roomId][userId].timeout);
        }
        typingUsers.value[roomId][userId] = {
            username,
            timeout: setTimeout(() => {
                delete typingUsers.value[roomId][userId];
            }, 3000),
        };
    };

    const removeRoomFromStore = (roomId) => {
        rooms.value = rooms.value.filter(r =>
            (r.room_id ?? r.id) !== Number(roomId)
        );
        if (activeRoomId.value === Number(roomId)) {
            activeRoomId.value = null;
            delete messagesByRoom.value[String(roomId)];
        }
    };

    return {
        rooms,
        activeRoomId,
        messagesByRoom,
        isLoadingRooms,
        isLoadingMessages,
        typingUsers,
        unreadByRoom,
        closeRoom,
        getRooms,
        createRoom,
        openDirect,
        openTaskChat,
        openClassChat,
        getUsers,
        selectRoom,
        loadMessages,
        addIncomingMessage,
        updateMessageInStore,
        removeMessageFromStore,
        editMessageAction,
        deleteMessageAction,
        setUserTyping,
        removeRoomFromStore,
    };
});
