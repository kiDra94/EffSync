<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Search, SquarePen } from '@lucide/vue';
import UiMenu from '@/components/ui/UiMenu.vue';
import ChatRoomItem from './ChatRoomItem.vue';
import CreateGroupModal from './modals/CreateGroupModal.vue';
import CreateDirectModal from './modals/CreateDirectModal.vue';
import { lastMessageOf, roomKind, roomName, sortRooms } from '@/utils/chat';
import '@/components/ui/ui-control.css';

// #147 FE12 (frame 12-2): the 300 px list with search and "Neu"; groups
// (task, class and group chats) and direct chats in two lists, the newest
// message first (K10)
const props = defineProps({
  rooms: { type: Array, default: () => [] },
  messagesByRoom: { type: Object, default: () => ({}) },
  unreadByRoom: { type: Object, default: () => ({}) },
  activeRoomId: { type: [String, Number], default: null },
  userId: { type: [Number, String], default: null },
  isLoading: { type: Boolean, default: false },
  now: { type: Date, required: true },
});
const emit = defineEmits(['select', 'created']);
const { t } = useI18n();

const query = ref('');
const dialog = ref(null);
const newItems = computed(() => [
  { id: 'group', label: t('chat.newGroup') },
  { id: 'direct', label: t('chat.newDirect') },
]);

const roomId = (room) => room.room_id ?? room.id;
const sections = computed(() => {
  const q = query.value.trim().toLowerCase();
  const rooms = sortRooms(props.rooms, props.messagesByRoom)
    .filter((room) => !q || roomName(room, props.userId, t).toLowerCase().includes(q));
  return [
    { id: 'groups', label: t('chat.groups'), rooms: rooms.filter((room) => roomKind(room) !== 'direct') },
    { id: 'direct', label: t('chat.directs'), rooms: rooms.filter((room) => roomKind(room) === 'direct') },
  ].filter((section) => section.rooms.length);
});

function onCreated(room) {
  dialog.value = null;
  emit('created', room);
}
</script>

<template>
  <div class="room-list">
    <div class="room-list__head">
      <h1>{{ t('chat.title') }}</h1>
      <UiMenu :label="t('chat.new')" :text="t('chat.new')" :items="newItems" align="end" chip @select="dialog = $event">
        <template #icon><SquarePen aria-hidden="true" /></template>
      </UiMenu>
    </div>
    <label class="room-list__search">
      <Search aria-hidden="true" />
      <span class="visually-hidden">{{ t('chat.search') }}</span>
      <input v-model="query" type="search" class="ui-control" :placeholder="t('chat.search')" />
    </label>

    <p v-if="isLoading && !rooms.length" class="room-list__state" role="status">{{ t('chat.loadingRooms') }}</p>
    <p v-else-if="!rooms.length" class="room-list__state">{{ t('chat.noRooms') }}</p>
    <p v-else-if="!sections.length" class="room-list__state">{{ t('chat.noMatch') }}</p>

    <section v-for="section in sections" :key="section.id" class="room-list__section" :aria-label="section.label">
      <h2>{{ section.label }}</h2>
      <ChatRoomItem v-for="room in section.rooms" :key="roomId(room)" :room="room" :user-id="userId" :now="now"
        :last="lastMessageOf(room, messagesByRoom)" :unread="unreadByRoom[roomId(room)] ?? 0" :active="roomId(room) === activeRoomId"
        @select="emit('select', roomId(room))" />
    </section>

    <CreateGroupModal v-if="dialog === 'group'" @close="dialog = null" @created="onCreated" />
    <CreateDirectModal v-if="dialog === 'direct'" @close="dialog = null" @created="onCreated" />
  </div>
</template>

<style scoped>
.room-list { display: flex; flex-direction: column; gap: var(--sp-2); min-height: 0; padding: var(--sp-3); }
.room-list__head { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-2); padding: var(--sp-1) var(--sp-1) 0; }
.room-list__head h1 { margin: 0; font-size: var(--fs-xl); font-weight: 650; }
.room-list__search { position: relative; display: block; }
.room-list__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.room-list__search input { min-height: 40px; padding-left: 36px; border-color: transparent; border-radius: var(--r-full); background: var(--bg-subtle); }
.room-list__state { margin: var(--sp-4) var(--sp-2); color: var(--text-muted); font-size: var(--fs-sm); }
.room-list__section { display: grid; gap: 2px; }
.room-list__section h2 { margin: var(--sp-2) var(--sp-2) var(--sp-1); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
</style>
