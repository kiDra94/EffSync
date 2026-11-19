<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiDialog from './UiDialog.vue';
import UiField from './UiField.vue';
import UiInput from './UiInput.vue';
import UiButton from './UiButton.vue';

// #147 FE14: deleting something needs its exact name, case included (as T109
// for tasks); the button stays disabled until then. Without a name the word
// "löschen" stands in. The question stays open with the request's error.
const props = defineProps({
  title: { type: String, required: true },
  text: { type: String, required: true },
  name: { type: String, default: '' },
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
});
const emit = defineEmits(['confirm', 'close']);
const { t } = useI18n();
const typed = ref('');
const word = computed(() => props.name.trim() || t('confirm.word'));
const confirmed = computed(() => typed.value.trim() === word.value);
</script>

<template>
  <UiDialog :open="true" :title="title" size="sm" @update:open="emit('close')">
    <div class="name-confirm">
      <p>{{ text }}</p>
      <p v-if="name" class="name-confirm__name">{{ name }}</p>
      <UiField v-slot="field" id="confirm-name" :label="t('confirm.typeName', { name: word })">
        <UiInput :id="field.id" v-model="typed" autocomplete="off" @keydown.enter.prevent="confirmed && !busy && emit('confirm')" />
      </UiField>
      <p v-if="error" class="name-confirm__error" role="alert">{{ error }}</p>
    </div>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton variant="danger" data-test="confirm-delete" :disabled="!confirmed" :loading="busy" @click="emit('confirm')">{{ t('board.delete') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.name-confirm { display: grid; gap: var(--sp-3); }
.name-confirm p { margin: 0; }
.name-confirm__name { padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--bg-subtle); font-weight: 600; overflow-wrap: anywhere; }
.name-confirm__error { color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
</style>
