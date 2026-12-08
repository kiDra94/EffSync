<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Download, FileText } from '@lucide/vue';
import { intlLocale } from '@/i18n';
import { useDocumentStore } from '@/stores/entities/documentStore';
import { fileNameFromResponse, saveBlob } from '@/components/documents/documentFiles';

// #147 FE12 (frame 12-2, decision K12): a document sent in the chat, with
// its name and size, downloaded through the documents API
const props = defineProps({
  documentId: { type: Number, required: true },
  fallbackName: { type: String, default: '' },
});
const { t, locale } = useI18n();
const documentStore = useDocumentStore();
const info = ref(null);
const failed = ref(false);

onMounted(async () => {
  try {
    info.value = await documentStore.fetchDocument(props.documentId);
  } catch {
    failed.value = true;
  }
});

const name = computed(() => info.value?.name || props.fallbackName);
// "412 KB", "1,4 MB": compact, in the UI language
const size = computed(() => {
  const bytes = Number(info.value?.file_size);
  if (!bytes) return '';
  const number = new Intl.NumberFormat(intlLocale(locale.value), { maximumFractionDigits: bytes < 1024 ** 2 ? 0 : 1 });
  return bytes < 1024 ** 2 ? `${number.format(Math.max(1, bytes / 1024))} KB` : `${number.format(bytes / 1024 ** 2)} MB`;
});

async function download() {
  try {
    const response = await documentStore.fetchDocumentBinary(props.documentId);
    saveBlob(response.data, fileNameFromResponse(response, name.value));
  } catch {
    failed.value = true;
  }
}
</script>

<template>
  <div class="chat-file">
    <FileText class="chat-file__icon" aria-hidden="true" />
    <span class="chat-file__info">
      <span class="chat-file__name">{{ name }}</span>
      <span class="chat-file__meta num">{{ failed ? t('chat.fileUnavailable') : size }}</span>
    </span>
    <button type="button" class="chat-file__download" :aria-label="t('chat.download', { name })" :title="t('chat.download', { name })" @click="download">
      <Download aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.chat-file { display: flex; align-items: center; gap: var(--sp-3); max-width: 320px; padding: var(--sp-2) var(--sp-2) var(--sp-2) var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.chat-file__icon { width: 20px; height: 20px; flex: none; color: var(--text-2); }
.chat-file__info { display: grid; min-width: 0; flex: 1; }
.chat-file__name { overflow: hidden; font-size: var(--fs-sm); font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.chat-file__meta { color: var(--text-muted); font-size: var(--fs-xs); }
.chat-file__download { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-2); cursor: pointer; }
.chat-file__download:hover { background: var(--bg-hover); }
.chat-file__download:focus-visible { outline: 2px solid var(--focus-ring); }
.chat-file__download svg { width: 18px; height: 18px; }
</style>
