<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useChatStore } from '@/stores/entities/chatStore';
import { useChat } from '@/composables/useChat';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';
import ChatPeoplePicker from './ChatPeoplePicker.vue';

// a group chat with a name and its first members (the members are invited
// over the socket). #147 FE12: a UiDialog in both languages
const emit = defineEmits(['close', 'created']);
const { t } = useI18n();
const chatStore = useChatStore();
const { inviteToRoom } = useChat();

const name = ref('');
const memberIds = ref([]);
const nameError = ref('');
const error = ref('');
const saving = ref(false);

async function create() {
  nameError.value = name.value.trim() ? '' : t('chat.groupNameNeeded');
  if (nameError.value) return;
  saving.value = true;
  error.value = '';
  try {
    emit('created', await chatStore.createRoom({ name: name.value.trim(), is_private: false }, memberIds.value, inviteToRoom));
  } catch {
    error.value = t('chat.groupError');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UiDialog :open="true" :title="t('chat.newGroup')" @update:open="emit('close')">
    <form id="create-group" class="group-form" novalidate @submit.prevent="create">
      <UiField v-slot="field" id="group-name" :label="t('chat.groupName')" :error="nameError">
        <UiInput :id="field.id" v-model="name" :invalid="field.invalid" :described-by="field.describedBy" maxlength="50" @input="nameError = ''" />
      </UiField>
      <fieldset class="group-form__members">
        <legend>{{ t('chat.groupMembers', { n: memberIds.length }) }}</legend>
        <ChatPeoplePicker v-model="memberIds" multiple />
      </fieldset>
      <p v-if="error" class="group-form__error" role="alert">{{ error }}</p>
    </form>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="create-group" variant="primary" :loading="saving">{{ t('chat.createGroup') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.group-form { display: grid; gap: var(--sp-4); }
.group-form__members { margin: 0; padding: 0; border: 0; }
.group-form__members legend { margin-bottom: var(--sp-2); font-size: var(--fs-sm); font-weight: 600; color: var(--text-2); }
.group-form__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); }
</style>
