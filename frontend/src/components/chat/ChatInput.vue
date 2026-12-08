<script setup>
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Paperclip, SendHorizontal } from '@lucide/vue';
import { useChat } from '@/composables/useChat';
import { useDocumentStore } from '@/stores/entities/documentStore';
import { fileProblem } from '@/components/documents/documentFiles';
import { serverMessage } from '@/utils/serverMessage';
import '@/components/ui/ui-control.css';

// #147 FE12 (frame 12-2): the composer: attach, the text and send. Enter
// sends, Shift+Enter starts a new line. A file is uploaded as a document (the
// documents page's rules) and sent as "document:<id>" (decision K12).
const props = defineProps({
  roomId: { type: [String, Number], required: true },
  roomName: { type: String, required: true },
  // phones: a placeholder without the room's name, so it fits one line
  short: { type: Boolean, default: false },
});
const emit = defineEmits(['typing']);
const { t } = useI18n();
const { sendMessage } = useChat();
const documentStore = useDocumentStore();

const text = ref('');
const field = ref(null);
const picker = ref(null);
const uploading = ref('');
// { key } or { text }
const problem = ref(null);
const canSend = computed(() => text.value.trim().length > 0);
const placeholder = computed(() => (props.short ? t('chat.placeholderShort') : t('chat.placeholder', { name: props.roomName })));

function grow() {
  const el = field.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
}

async function send() {
  const value = text.value.trim();
  if (!value) return;
  problem.value = null;
  if (await sendMessage(props.roomId, value)) {
    text.value = '';
    await nextTick();
    grow();
  } else {
    problem.value = { key: 'chat.sendError' };
  }
}

function onKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    send();
  }
}

async function attach(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  const key = fileProblem(file);
  if (key) {
    problem.value = { key };
    return;
  }
  problem.value = null;
  uploading.value = file.name;
  try {
    const document = await documentStore.uploadDocument(file);
    const id = document.document_id ?? document.id;
    if (!(await sendMessage(props.roomId, file.name, `document:${id}`))) {
      problem.value = { key: 'chat.sendError' };
      // no message names it: the upload goes again (FE12 review)
      documentStore.deleteDocument(id).catch(() => {});
    }
  } catch (error) {
    problem.value = { text: serverMessage(error) ?? t('chat.uploadError') };
  } finally {
    uploading.value = '';
  }
}
</script>

<template>
  <div class="chat-input">
    <p v-if="uploading" class="chat-input__note" role="status">{{ t('chat.uploading', { name: uploading }) }}</p>
    <p v-if="problem" class="chat-input__note is-error" role="alert">{{ problem.key ? t(problem.key) : problem.text }}</p>
    <div class="chat-input__row">
      <button type="button" class="chat-input__attach" :disabled="Boolean(uploading)" :aria-label="t('chat.attach')" :title="t('chat.attach')" @click="picker.click()">
        <Paperclip aria-hidden="true" />
      </button>
      <input ref="picker" type="file" class="visually-hidden" tabindex="-1" aria-hidden="true" @change="attach" />
      <textarea ref="field" v-model="text" class="ui-control chat-input__text" rows="1" :placeholder="placeholder"
        :aria-label="t('chat.placeholder', { name: roomName })" @keydown="onKeydown" @input="grow(); emit('typing')" />
      <button type="button" class="chat-input__send" :disabled="!canSend" :aria-label="t('chat.send')" :title="t('chat.send')" @click="send">
        <SendHorizontal aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.chat-input { display: grid; gap: var(--sp-1); padding: var(--sp-2) var(--sp-4) var(--sp-4); }
.chat-input__note { margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
.chat-input__note.is-error { color: var(--st-overdue); font-weight: 600; }
.chat-input__row { display: flex; align-items: flex-end; gap: var(--sp-2); }
.chat-input__text { min-height: 44px; max-height: 160px; padding: 10px var(--sp-4); border-color: transparent; border-radius: 22px; background: var(--bg-subtle); resize: none; line-height: 1.45; }
.chat-input__attach, .chat-input__send { display: grid; place-items: center; width: 44px; height: 44px; flex: none; border: 0; border-radius: var(--r-full); cursor: pointer; }
.chat-input__attach { background: none; color: var(--text-2); }
.chat-input__attach:hover { background: var(--bg-hover); }
.chat-input__send { background: var(--primary); color: var(--text-on-primary); }
.chat-input__send:hover:not(:disabled) { background: var(--primary-hover); }
.chat-input__send:disabled { opacity: 0.5; cursor: default; }
.chat-input__attach:focus-visible, .chat-input__send:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.chat-input svg { width: 20px; height: 20px; }
</style>
