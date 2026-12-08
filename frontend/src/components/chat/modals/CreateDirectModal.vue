<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useChatStore } from '@/stores/entities/chatStore';
import UiDialog from '@/components/ui/UiDialog.vue';
import ChatPeoplePicker from './ChatPeoplePicker.vue';

// a direct chat with one person; T113 (M21): the server returns the existing
// room instead of a second one. #147 FE12: a UiDialog in both languages
const emit = defineEmits(['close', 'created']);
const { t } = useI18n();
const chatStore = useChatStore();
const error = ref('');

async function open(person) {
  error.value = '';
  try {
    emit('created', await chatStore.openDirect(person.user_id));
  } catch {
    error.value = t('chat.directError');
  }
}
</script>

<template>
  <UiDialog :open="true" :title="t('chat.newDirect')" size="sm" @update:open="emit('close')">
    <ChatPeoplePicker @pick="open" />
    <p v-if="error" class="dialog-error" role="alert">{{ error }}</p>
  </UiDialog>
</template>

<style scoped>
.dialog-error { margin: var(--sp-3) 0 0; color: var(--st-overdue); font-size: var(--fs-sm); }
</style>
