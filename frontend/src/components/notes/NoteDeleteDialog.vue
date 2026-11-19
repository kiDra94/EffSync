<script setup>
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiButton from '@/components/ui/UiButton.vue';

// asks before a note is deleted; #147 FE13: a UiDialog in both languages
defineProps({
  note: { type: Object, required: true },
  // the request runs / its error, so the question stays until it's done (FE13 review)
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
});
const emit = defineEmits(['delete', 'close']);
const { t } = useI18n();
</script>

<template>
  <UiDialog :open="true" :title="t('notes.deleteTitle')" size="sm" @update:open="emit('close')">
    <p class="note-delete">{{ t('notes.deleteText', { title: note.title }) }}</p>
    <p v-if="error" class="note-delete is-error" role="alert">{{ error }}</p>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton variant="danger" data-test="confirm-delete" :loading="busy" @click="emit('delete')">{{ t('board.delete') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.note-delete { margin: 0; overflow-wrap: anywhere; }
.note-delete.is-error { margin-top: var(--sp-3); color: var(--st-overdue); font-weight: 600; }
</style>
