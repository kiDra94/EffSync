<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { MessagesSquare } from '@lucide/vue';
import { useChatStore } from '@/stores/entities/chatStore';
import { useAuthStore } from '@/stores/authStore';
import { useChat } from '@/composables/useChat';
import { useMediaQuery, PHONE_QUERY } from '@/composables/useMediaQuery';
import { useNow } from '@/composables/useNow';
import ChatRoomList from '@/components/chat/ChatRoomList.vue';
import ChatWindow from '@/components/chat/ChatWindow.vue';

// The chat (T29, FA-40/41, UC-06). #147 FE12 (frames 12-2, 11-2): the room
// list and the conversation side by side; on phones one pane at a time, the
// conversation with a back button. The open room is in the address
// (/chat?room=<id>), so a task or class chat opens from elsewhere (M21).
const { t } = useI18n();
const chatStore = useChatStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const phone = useMediaQuery(PHONE_QUERY);
const now = useNow();
const { connect, joinRoom } = useChat();

const activeRoom = computed(() => chatStore.rooms.find((room) => (room.room_id ?? room.id) === chatStore.activeRoomId) ?? null);
const typingUsers = computed(() => Object.entries(chatStore.typingUsers[chatStore.activeRoomId] ?? {})
  .map(([userId, data]) => ({ userId: Number(userId), username: data.username })));

// the socket stays in every room's channel (the server joins them all on
// connect): leaving one stopped its new messages, previews and unread counts
// (FE12 review), so a room is only joined, never left here
async function open(roomId) {
  await chatStore.selectRoom(roomId);
  await joinRoom(roomId);
}

// a click sets the address; the watcher below opens the room
function select(roomId) {
  if (Number(route.query.room) === roomId) return open(roomId);
  return router.push({ query: { ...route.query, room: String(roomId) } });
}
// createRoom already reloads the list; a direct chat new to it is loaded by
// the address watcher (FE12 review: one request, not two)
function onCreated(room) {
  return select(room.room_id ?? room.id);
}
function back() {
  chatStore.closeRoom();
  const query = { ...route.query };
  delete query.room;
  router.push({ query });
}

watch(() => route.query.room, async (room) => {
  const roomId = Number(room);
  if (!roomId) {
    if (chatStore.activeRoomId) back();
    return;
  }
  if (roomId === chatStore.activeRoomId) return;
  // M26: a room opened from the search or a task may be new to the list
  if (!chatStore.rooms.some((r) => (r.room_id ?? r.id) === roomId)) await chatStore.getRooms();
  await open(roomId);
});

// #160 (P4): messages that arrived while the tab was hidden are read on return
function onVisibility() {
  if (document.visibilityState !== 'hidden') chatStore.readOpenRoom();
}
// #160 (RT2 review): away from the chat no room is open, so new messages
// count as unread instead of being marked read
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibility);
  chatStore.closeRoom();
});

onMounted(async () => {
  document.addEventListener('visibilitychange', onVisibility);
  connect();
  await chatStore.getRooms();
  const roomId = Number(route.query.room);
  if (roomId) await open(roomId);
  else chatStore.closeRoom();
});
</script>

<template>
  <div class="chat" :class="{ 'has-room': activeRoom, 'is-phone': phone }">
    <aside v-if="!phone || !activeRoom" class="chat__list">
      <ChatRoomList :rooms="chatStore.rooms" :messages-by-room="chatStore.messagesByRoom" :unread-by-room="chatStore.unreadByRoom"
        :active-room-id="chatStore.activeRoomId" :user-id="authStore.userId" :is-loading="chatStore.isLoadingRooms" :now="now"
        @select="select" @created="onCreated" />
    </aside>
    <div v-if="!phone || activeRoom" class="chat__main">
      <ChatWindow v-if="activeRoom" :room="activeRoom" :messages="chatStore.messagesByRoom[chatStore.activeRoomId] ?? []"
        :is-loading="chatStore.isLoadingMessages" :typing-users="typingUsers" :phone="phone" @back="back" />
      <div v-else class="chat__empty">
        <MessagesSquare aria-hidden="true" />
        <p>{{ t('chat.pick') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat { display: grid; grid-template-columns: 300px minmax(0, 1fr); height: 100%; min-height: 0; overflow: hidden; border-radius: var(--r-sheet); background: var(--bg-sheet); color: var(--text); }
.chat.is-phone { grid-template-columns: minmax(0, 1fr); border-radius: 0; }
.chat__list { min-height: 0; overflow-y: auto; border-right: 1px solid var(--border); }
.is-phone .chat__list { border-right: 0; }
.chat__main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.chat__empty { display: grid; place-content: center; justify-items: center; gap: var(--sp-2); flex: 1; color: var(--text-muted); }
.chat__empty svg { width: 32px; height: 32px; }
.chat__empty p { margin: 0; }
</style>
