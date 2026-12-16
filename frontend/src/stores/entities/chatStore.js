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
    markRoomRead,
} from '@/api/chat';

// #160 (READ_TRACKING_GOALS.md P4): at most one read per room this often
const READ_EVERY_MS = 3000;

/**
 * The chat: the rooms with their unread counts, each room's messages, who is
 * typing, and how far the user has read.
 */
export const useChatStore = defineStore('chat', () => {
    const rooms = ref([]);
    const activeRoomId = ref(null);
    const messagesByRoom = ref({});
    const isLoadingRooms = ref(false);
    const isLoadingMessages = ref(false);
    const typingUsers = ref({});
    // others' messages for rooms that aren't open: #160, from the server's
    // unread_count on every list load, plus the socket's since then (K11)
    const unreadByRoom = ref({});
    const authStore = useAuthStore();

    // #160 (RT2 review): socket messages that arrive while the list loads,
    // which the server's snapshot may not have counted yet
    let arrivedWhileLoading = null;
    const getRooms = async () => {
        isLoadingRooms.value = true;
        arrivedWhileLoading = {};
        try {
            rooms.value = await fetchRooms();
            const arrived = arrivedWhileLoading;
            const counts = {};
            for (const room of rooms.value) {
                const roomId = room.room_id ?? room.id;
                if (roomId === activeRoomId.value) continue;
                // a read still on its way: the server's count is older (RT2 review)
                const count = readPending(roomId)
                    ? (unreadByRoom.value[roomId] ?? 0)
                    : Math.max(room.unread_count ?? 0, arrived[roomId] ?? 0);
                if (count > 0) counts[roomId] = count;
            }
            unreadByRoom.value = counts;
        } finally {
            arrivedWhileLoading = null;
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

    // #160 (P4): a room's reads, at once when it opens, then at most every
    // READ_EVERY_MS, the last one always. Each goes up to the newest message
    // shown when it was asked for, not when it is sent (RT2 review). A failed
    // read isn't shown: the next one, or the next list load, catches up
    const reads = {};
    const readPending = (roomId) => !!(reads[roomId]?.timer || reads[roomId]?.inFlight);
    const sendRead = (roomId) => {
        const entry = reads[roomId];
        clearTimeout(entry.timer);
        entry.timer = null;
        entry.last = Date.now();
        // nobody signed in any more (a logout), or nothing shown yet
        if (!authStore.userId || !entry.upTo) return;
        entry.inFlight += 1;
        markRoomRead(roomId, entry.upTo)
            .catch(() => {})
            .finally(() => { entry.inFlight -= 1; });
    };
    const markRead = (roomId, { now = false } = {}) => {
        const entry = (reads[roomId] ??= { last: 0, timer: null, upTo: null, inFlight: 0 });
        const messages = messagesByRoom.value[roomId] ?? [];
        const newest = messages[messages.length - 1];
        // without a loaded message the server would mark its newest (RT2 review)
        if (!newest) return;
        entry.upTo = Math.max(entry.upTo ?? 0, Number(newest.message_id ?? newest.id));
        const wait = entry.last + READ_EVERY_MS - Date.now();
        if (now || wait <= 0) sendRead(roomId);
        else entry.timer ??= setTimeout(() => sendRead(roomId), wait);
    };
    /** A room the user leaves keeps no timer: what they saw is sent now. */
    const flushReads = () => {
        for (const roomId of Object.keys(reads)) {
            if (reads[roomId].timer) sendRead(Number(roomId));
        }
    };
    const visible = () => document.visibilityState !== 'hidden';

    /** #160: the open room's new messages count as read once the tab is visible again. */
    const readOpenRoom = () => {
        if (activeRoomId.value && visible()) markRead(activeRoomId.value);
    };

    const selectRoom = async (roomId) => {
        if (roomId !== activeRoomId.value) flushReads();
        activeRoomId.value = roomId;
        const rest = { ...unreadByRoom.value };
        delete rest[roomId];
        unreadByRoom.value = rest;
        const room = rooms.value.find(r => (r.room_id ?? r.id) === roomId);
        if (!room?.chat_room_users?.length) {
            await getRooms();
        }
        await loadMessages(roomId);
        // a hidden tab reads it when it is shown again (readOpenRoom)
        if (activeRoomId.value === roomId && visible()) markRead(roomId, { now: true });
    };

    /**
     * #160 (P3): a direct chat's member has read up to messageId (room:read);
     * when it is the user, in another tab, the badge here goes too (RT2 review).
     */
    const applyRead = ({ roomId, userId, messageId }) => {
        const id = Number(roomId);
        const room = rooms.value.find((r) => (r.room_id ?? r.id) === id);
        const member = room?.chat_room_users?.find((m) => Number(m.user_id) === Number(userId));
        if (member && !(member.last_read_message_id >= messageId)) member.last_read_message_id = messageId;
        if (Number(userId) === Number(authStore.userId) && unreadByRoom.value[id]) {
            const rest = { ...unreadByRoom.value };
            delete rest[id];
            unreadByRoom.value = rest;
        }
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
            if (arrivedWhileLoading) arrivedWhileLoading[roomId] = (arrivedWhileLoading[roomId] ?? 0) + 1;
        } else if (!own && visible()) {
            markRead(roomId);
        }
    };

    /**
     * #147 FE12: back to the room list on phones; no room is open. #160: also
     * when the chat page goes, so its new messages count as unread (RT2 review).
     */
    const closeRoom = () => {
        flushReads();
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
        readOpenRoom,
        applyRead,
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
