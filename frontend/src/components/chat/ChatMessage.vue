<script setup>
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Pencil, Trash2 } from '@lucide/vue';
import { intlLocale } from '@/i18n';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import ChatFileCard from './ChatFileCard.vue';
import { attachmentId, fullName } from '@/utils/chat';
import '@/components/ui/ui-control.css';

// #147 FE12 (frames 12-2, 11-2): a compact bubble; others' on the left with
// avatar, name and time at the start of a run, own ones on the right in
// primary with the time below; a document as a file card (K12). The own
// messages are edited and deleted in place (T29).
const props = defineProps({
  message: { type: Object, required: true },
  own: { type: Boolean, default: false },
  first: { type: Boolean, default: true },
  // the end of a run: an own message shows its time here (frame 12-2)
  last: { type: Boolean, default: true },
  // #160: the other person of a direct chat has read up to this own message
  seen: { type: Boolean, default: false },
});
const emit = defineEmits(['edit', 'delete']);
const { t, locale } = useI18n();

const id = computed(() => props.message.message_id ?? props.message.id);
const text = computed(() => props.message.message ?? props.message.content ?? '');
const author = computed(() => fullName(props.message.users ?? props.message.sender) || t('chat.unknown'));
const documentId = computed(() => attachmentId(props.message.file_path));
const time = computed(() => new Intl.DateTimeFormat(intlLocale(locale.value), { hour: '2-digit', minute: '2-digit' })
  .format(new Date(props.message.created_at ?? props.message.createdAt)));

const editing = ref(false);
const draft = ref('');
const editor = ref(null);
async function startEdit() {
  draft.value = text.value;
  editing.value = true;
  await nextTick();
  editor.value?.focus();
}
function saveEdit() {
  const value = draft.value.trim();
  if (value && value !== text.value) emit('edit', id.value, value);
  editing.value = false;
}
</script>

<template>
  <div class="chat-msg" :class="{ 'is-own': own, 'is-first': first }">
    <UiAvatar v-if="!own && first" class="chat-msg__avatar" :name="author" size="sm" />
    <div class="chat-msg__body">
      <p v-if="!own && first" class="chat-msg__head"><span class="chat-msg__author">{{ author }}</span> <span class="chat-msg__time num">{{ time }}</span></p>
      <form v-if="editing" class="chat-msg__edit" @submit.prevent="saveEdit">
        <textarea ref="editor" v-model="draft" class="ui-control" rows="2" :aria-label="t('chat.editLabel')"
          @keydown.enter.exact.prevent="saveEdit" @keydown.esc.stop.prevent="editing = false" />
        <span class="chat-msg__edit-actions">
          <button type="button" class="chat-msg__link" @click="editing = false">{{ t('form.cancel') }}</button>
          <button type="submit" class="chat-msg__link is-primary" data-test="save-edit">{{ t('form.save') }}</button>
        </span>
      </form>
      <template v-else>
        <ChatFileCard v-if="documentId" :document-id="documentId" :fallback-name="text" />
        <p v-else class="chat-msg__text">{{ text }}</p>
      </template>
      <p v-if="own && (last || seen)" class="chat-msg__time num"><template v-if="last">{{ time }}</template><template v-if="last && seen"> · </template><span v-if="seen" data-test="seen">{{ t('chat.seen') }}</span></p>
    </div>
    <div v-if="own && !editing" class="chat-msg__actions">
      <button v-if="!documentId" type="button" data-test="edit" :aria-label="t('chat.edit')" :title="t('chat.edit')" @click="startEdit"><Pencil aria-hidden="true" /></button>
      <button type="button" data-test="delete" :aria-label="t('chat.delete')" :title="t('chat.delete')" @click="emit('delete', id)"><Trash2 aria-hidden="true" /></button>
    </div>
  </div>
</template>

<style scoped>
.chat-msg { position: relative; display: flex; align-items: flex-start; gap: var(--sp-3); padding-left: 44px; }
.chat-msg.is-first:not(.is-own) { padding-left: 0; margin-top: var(--sp-3); }
.chat-msg.is-own { flex-direction: row-reverse; padding-left: 0; }
.chat-msg.is-own.is-first { margin-top: var(--sp-3); }
.chat-msg__avatar { flex: none; margin-top: 2px; }
.chat-msg__body { display: grid; justify-items: start; gap: 4px; min-width: 0; max-width: min(640px, 80%); }
.is-own .chat-msg__body { justify-items: end; }
.chat-msg__head { margin: 0; font-size: var(--fs-sm); }
.chat-msg__author { font-weight: 650; }
.chat-msg__time { margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
.chat-msg__text { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: 14px; background: var(--bg-hover); color: var(--text); white-space: pre-wrap; overflow-wrap: anywhere; }
.is-own .chat-msg__text { background: var(--primary); color: var(--text-on-primary); }
.chat-msg__edit { display: grid; gap: var(--sp-1); width: min(420px, 70vw); }
.chat-msg__edit-actions { display: flex; justify-content: flex-end; gap: var(--sp-2); }
.chat-msg__link { padding: 4px 6px; border: 0; background: none; color: var(--text-2); font: 600 var(--fs-xs) var(--font); cursor: pointer; }
.chat-msg__link.is-primary { color: var(--primary-text); }
.chat-msg__actions { display: flex; align-self: center; gap: 2px; opacity: 0; transition: opacity var(--dur-fast); }
.chat-msg:hover .chat-msg__actions, .chat-msg__actions:focus-within { opacity: 1; }
.chat-msg__actions button { display: grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-muted); cursor: pointer; }
.chat-msg__actions button:hover { background: var(--bg-hover); color: var(--text); }
.chat-msg__actions button:focus-visible, .chat-msg__link:focus-visible { outline: 2px solid var(--focus-ring); }
.chat-msg__actions svg { width: 15px; height: 15px; }
@media (hover: none) { .chat-msg__actions { opacity: 1; } }
</style>
