<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { ArrowLeft, ClipboardCheck, MessagesSquare, Users } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { useChat } from '@/composables/useChat';
import { useNow } from '@/composables/useNow';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiMenu from '@/components/ui/UiMenu.vue';
import ChatMessage from './ChatMessage.vue';
import ChatInput from './ChatInput.vue';
import { fullName, otherMember, roomKind, roomName, timeline } from '@/utils/chat';

// #147 FE12 (frames 12-2, 11-2): the conversation: a header with the members
// and "Zur Aufgabe" (TaskDetail) for a task chat, the timeline with day
// separators, the typing hint and the composer. On phones a back button.
const props = defineProps({
  room: { type: Object, required: true },
  messages: { type: Array, default: () => [] },
  isLoading: { type: Boolean, default: false },
  typingUsers: { type: Array, default: () => [] },
  phone: { type: Boolean, default: false },
  // for tests; else the shared minute clock
  now: { type: Date, default: null },
});
const emit = defineEmits(['back']);
const { t, locale } = useI18n();
const authStore = useAuthStore();
const { editMessage, deleteMessage, sendTyping, deleteRoom } = useChat();
const clock = useNow();

const roomId = computed(() => props.room.room_id ?? props.room.id);
const userId = computed(() => Number(authStore.userId));
const kind = computed(() => roomKind(props.room));
const name = computed(() => roomName(props.room, userId.value, t));
const other = computed(() => (kind.value === 'direct' ? otherMember(props.room, userId.value) : null));
const members = computed(() => props.room.chat_room_users ?? []);
const KIND_ICONS = { task: ClipboardCheck, class: Users, group: MessagesSquare };

// "5 Mitglieder · Felix, Lukas, Julia, Peter und du"
const subtitle = computed(() => {
  if (kind.value === 'direct') return t('chat.direct');
  const others = members.value.filter((m) => Number(m.user_id) !== userId.value).map((m) => m.users?.firstname).filter(Boolean);
  const shown = others.slice(0, 4);
  const names = others.length > 4 ? t('chat.namesMore', { names: shown.join(', '), n: others.length - 4 }) : t('chat.namesYou', { names: shown.join(', ') });
  return `${t('chat.memberCount', { n: members.value.length }, members.value.length)} · ${shown.length ? names : t('chat.onlyYou')}`;
});

const typing = computed(() => {
  const names = props.typingUsers.filter((u) => Number(u.userId) !== userId.value).map((u) => u.username);
  if (!names.length) return '';
  return names.length === 1 ? t('chat.typingOne', { name: names[0] }) : t('chat.typingMany', { names: names.join(', ') });
});

const items = computed(() => timeline(props.messages, userId.value, props.now ?? clock.value, locale.value, t));

// #160 (P3): in a direct chat, "Gelesen" under the own newest message the
// other person has read; the server sends read markers for direct chats only
const seenKey = computed(() => {
  const marker = other.value ? members.value.find((m) => Number(m.user_id) === Number(other.value.user_id))?.last_read_message_id : null;
  if (marker == null) return null;
  let key = null;
  for (const item of items.value) {
    if (item.type === 'message' && item.own && Number(item.message.message_id ?? item.message.id) <= marker) key = item.key;
  }
  return key;
});

const scroller = ref(null);
async function toBottom() {
  await nextTick();
  if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight;
}
watch(() => [roomId.value, props.messages.length], toBottom, { immediate: true });

const showMembers = ref(false);
const confirmDelete = ref(false);
const isOwner = computed(() => Number(props.room.created_by) === userId.value);
const menuItems = computed(() => [
  { id: 'members', label: t('chat.members') },
  ...(isOwner.value ? [{ id: 'delete', label: t('chat.deleteRoom'), danger: true }] : []),
]);
function onMenu(id) {
  if (id === 'members') showMembers.value = true;
  if (id === 'delete') confirmDelete.value = true;
}
function removeRoom() {
  deleteRoom(roomId.value);
  confirmDelete.value = false;
}
</script>

<template>
  <section class="chat-window" :aria-label="name">
    <header class="chat-window__head">
      <button v-if="phone" type="button" class="chat-window__back" data-test="back" :aria-label="t('chat.back')" :title="t('chat.back')" @click="emit('back')">
        <ArrowLeft aria-hidden="true" />
      </button>
      <UiAvatar v-if="other" :name="fullName(other)" size="sm" />
      <span v-else class="chat-window__icon" aria-hidden="true"><component :is="KIND_ICONS[kind]" /></span>
      <div class="chat-window__title">
        <h2>{{ name }}</h2>
        <p class="chat-window__members">{{ subtitle }}</p>
      </div>
      <RouterLink v-if="room.task_id" :to="{ name: 'TaskDetail', params: { id: room.task_id } }" class="chat-window__task" :aria-label="t('chat.toTask')">
        <ClipboardCheck aria-hidden="true" /><span>{{ t('chat.toTask') }}</span>
      </RouterLink>
      <UiMenu :label="t('chat.roomMenu', { name })" :items="menuItems" align="end" @select="onMenu" />
    </header>

    <div ref="scroller" class="chat-window__scroll" tabindex="0" role="log" :aria-label="t('chat.messages', { name })">
      <p v-if="isLoading && !messages.length" class="chat-window__state" role="status">{{ t('chat.loadingMessages') }}</p>
      <p v-else-if="!messages.length" class="chat-window__state">{{ t('chat.empty') }}</p>
      <template v-for="item in items" :key="item.key">
        <p v-if="item.type === 'day'" class="chat-window__day">{{ item.label }}</p>
        <ChatMessage v-else :message="item.message" :own="item.own" :first="item.first" :last="item.last" :seen="item.key === seenKey"
          @edit="(id, text) => editMessage(id, text)" @delete="(id) => deleteMessage(id)" />
      </template>
    </div>

    <p class="chat-window__typing" aria-live="polite">{{ typing }}</p>
    <ChatInput :room-id="roomId" :room-name="name" :short="phone" @typing="sendTyping(roomId)" />

    <UiDialog :open="showMembers" :title="t('chat.members')" size="sm" @update:open="showMembers = $event">
      <ul class="chat-window__member-list">
        <li v-for="member in members" :key="member.user_id">
          <UiAvatar :name="fullName(member.users)" size="sm" />
          <span>{{ fullName(member.users) }}<template v-if="Number(member.user_id) === userId"> ({{ t('chat.you') }})</template></span>
        </li>
      </ul>
    </UiDialog>
    <UiDialog :open="confirmDelete" :title="t('chat.deleteRoomTitle')" size="sm" @update:open="confirmDelete = $event">
      <p class="chat-window__confirm">{{ t('chat.deleteRoomText', { name }) }}</p>
      <template #footer>
        <UiButton @click="confirmDelete = false">{{ t('form.cancel') }}</UiButton>
        <UiButton variant="danger" data-test="confirm-delete-room" @click="removeRoom">{{ t('chat.deleteRoom') }}</UiButton>
      </template>
    </UiDialog>
  </section>
</template>

<style scoped>
.chat-window { display: flex; flex-direction: column; min-height: 0; height: 100%; }
.chat-window__head { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--border); }
.chat-window__back { display: grid; place-items: center; width: 40px; height: 40px; margin-left: calc(-1 * var(--sp-2)); border: 0; border-radius: var(--r-full); background: none; color: var(--text-2); cursor: pointer; }
.chat-window__back:focus-visible { outline: 2px solid var(--focus-ring); }
.chat-window__back svg { width: 20px; height: 20px; }
.chat-window__icon { display: grid; place-items: center; width: 36px; height: 36px; flex: none; border-radius: var(--r-control); background: var(--primary-subtle); color: var(--primary-text); }
.chat-window__icon svg { width: 18px; height: 18px; }
.chat-window__title { min-width: 0; flex: 1; }
.chat-window__title h2 { margin: 0; overflow: hidden; font-size: var(--fs-lg); font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.chat-window__members { margin: 0; overflow: hidden; color: var(--text-muted); font-size: var(--fs-xs); text-overflow: ellipsis; white-space: nowrap; }
.chat-window__task { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 var(--sp-3); flex: none; border-radius: var(--r-full); background: var(--bg-hover); color: var(--text); font-size: var(--fs-sm); font-weight: 600; text-decoration: none; }
.chat-window__task:hover { background: var(--bg-pressed); }
.chat-window__task:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.chat-window__task svg { width: 16px; height: 16px; }
.chat-window__scroll { display: flex; flex-direction: column; gap: 4px; min-height: 0; flex: 1; overflow-y: auto; padding: var(--sp-4) var(--sp-5); }
.chat-window__scroll:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.chat-window__state { margin: auto; color: var(--text-muted); font-size: var(--fs-sm); }
.chat-window__day { margin: var(--sp-4) 0 0; color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; text-align: center; }
.chat-window__typing { min-height: 1.4em; margin: 0; padding: 0 var(--sp-5); color: var(--text-muted); font-size: var(--fs-xs); }
.chat-window__member-list { display: grid; gap: var(--sp-2); margin: 0; padding: 0; list-style: none; }
.chat-window__member-list li { display: flex; align-items: center; gap: var(--sp-3); }
.chat-window__confirm { margin: 0; }
@media (max-width: 600px) {
  .chat-window__task span { display: none; }
  .chat-window__task { width: 36px; padding: 0; justify-content: center; }
  .chat-window__scroll { padding: var(--sp-3); }
}
</style>
