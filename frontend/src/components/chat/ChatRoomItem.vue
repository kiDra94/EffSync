<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ClipboardCheck, MessagesSquare, Users } from '@lucide/vue';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import { attachmentId, fullName, messageTime, otherMember, roomKind, roomName } from '@/utils/chat';

// #147 FE12 (frame 12-2): one room in the list: an avatar or the kind's icon,
// the name, the newest message with its author (K10), its time and the
// unread count of this session (K11). The kind from the room's data (M21).
const props = defineProps({
  room: { type: Object, required: true },
  userId: { type: [Number, String], default: null },
  last: { type: Object, default: null },
  unread: { type: Number, default: 0 },
  active: { type: Boolean, default: false },
  now: { type: Date, required: true },
});
const emit = defineEmits(['select']);
const { t, locale } = useI18n();

// written out, so check:i18n sees every key in use
const KIND_KEYS = { task: 'chat.kind.task', class: 'chat.kind.class', direct: 'chat.kind.direct', group: 'chat.kind.group' };
const KIND_ICONS = { task: ClipboardCheck, class: Users, group: MessagesSquare };
const kind = computed(() => roomKind(props.room));
const name = computed(() => roomName(props.room, props.userId, t));
const other = computed(() => (kind.value === 'direct' ? otherMember(props.room, props.userId) : null));

const preview = computed(() => {
  if (!props.last) return t('chat.noMessages');
  const text = attachmentId(props.last.file_path) ? t('chat.fileNamed', { name: props.last.message }) : props.last.message;
  if (Number(props.last.user_id) === Number(props.userId)) return t('chat.youSaid', { text });
  // the first name in groups; in a direct chat the room's name says who
  const author = props.last.users?.firstname;
  return kind.value === 'direct' || !author ? text : t('chat.someoneSaid', { name: author, text });
});
const time = computed(() => (props.last ? messageTime(new Date(props.last.created_at), props.now, locale.value, t) : ''));
</script>

<template>
  <button type="button" class="room-item" :class="{ 'is-active': active, 'is-unread': unread > 0 }" :aria-current="active ? 'true' : undefined"
    @click="emit('select')">
    <UiAvatar v-if="other" :name="fullName(other)" size="sm" />
    <span v-else class="room-item__icon" aria-hidden="true"><component :is="KIND_ICONS[kind]" /></span>
    <span class="room-item__body">
      <span class="room-item__top">
        <span class="room-item__name">{{ name }}</span>
        <span class="room-item__kind visually-hidden">{{ t(KIND_KEYS[kind]) }}</span>
        <span v-if="time" class="room-item__time num">{{ time }}</span>
      </span>
      <span class="room-item__bottom">
        <span class="room-item__preview">{{ preview }}</span>
        <span v-if="unread" class="room-item__badge num">
          <span aria-hidden="true">{{ unread }}</span><span class="visually-hidden">{{ t('chat.unread', { n: unread }, unread) }}</span>
        </span>
      </span>
    </span>
  </button>
</template>

<style scoped>
.room-item { display: flex; align-items: center; gap: var(--sp-3); width: 100%; min-height: 56px; padding: var(--sp-2) var(--sp-3); border: 0; border-radius: var(--r-control); background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.room-item:hover { background: var(--bg-hover); }
.room-item:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.room-item.is-active { background: var(--primary-subtle); }
.room-item__icon { display: grid; place-items: center; width: 32px; height: 32px; flex: none; border-radius: var(--r-control); background: var(--primary-subtle); color: var(--primary-text); }
.room-item__icon svg { width: 18px; height: 18px; }
.room-item__body { display: grid; gap: 2px; min-width: 0; flex: 1; }
.room-item__top, .room-item__bottom { display: flex; align-items: center; gap: var(--sp-2); min-width: 0; }
.room-item__name { min-width: 0; overflow: hidden; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.room-item__time { margin-left: auto; flex: none; color: var(--text-muted); font-size: var(--fs-xs); }
.room-item__preview { min-width: 0; flex: 1; overflow: hidden; color: var(--text-muted); font-size: var(--fs-sm); text-overflow: ellipsis; white-space: nowrap; }
.is-unread .room-item__preview { color: var(--text); font-weight: 600; }
.room-item__badge { display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 6px; flex: none; border-radius: var(--r-full); background: var(--primary); color: var(--text-on-primary); font-size: var(--fs-xs); font-weight: 700; }
</style>
