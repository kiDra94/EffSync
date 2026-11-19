<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// deleting a template needs its exact name, as deleting a task (T109); the
// button stays disabled until then. #147 FE13: a UiDialog in both languages
const props = defineProps({
  template: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
});
const emit = defineEmits(['delete', 'close']);
const { t } = useI18n();
const typed = ref('');
// a template without a name asks for the word "löschen" instead (FE13 review)
const word = computed(() => String(props.template.name ?? '').trim() || t('templates.deleteWord'));
const confirmed = computed(() => typed.value.trim() === word.value);
</script>

<template>
  <UiDialog :open="true" :title="t('templates.deleteTitle')" size="sm" @update:open="emit('close')">
    <div class="template-delete">
      <p>{{ t('templates.deleteText') }}</p>
      <p class="template-delete__name">{{ template.name || t('templates.unnamed') }}</p>
      <UiField v-slot="field" id="confirm-template-name" :label="t('templates.deleteConfirm', { name: word })">
        <UiInput :id="field.id" v-model="typed" autocomplete="off" @keydown.enter.prevent="confirmed && emit('delete')" />
      </UiField>
      <p v-if="error" class="template-delete__error" role="alert">{{ error }}</p>
    </div>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton variant="danger" data-test="confirm-delete" :disabled="!confirmed" :loading="busy" @click="emit('delete')">{{ t('board.delete') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.template-delete { display: grid; gap: var(--sp-3); }
.template-delete p { margin: 0; }
.template-delete__error { color: var(--st-overdue); font-weight: 600; }
.template-delete__name { padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--bg-subtle); font-weight: 600; overflow-wrap: anywhere; }
</style>
