<script setup>
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { PRIORITIES } from '@/config/priorities';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import UiButton from '@/components/ui/UiButton.vue';
import '@/components/ui/ui-control.css';

// T111: a personal note: title, text and priority (the four of T58, as
// priority_id). #147 FE13: a UiDialog in both languages, checked before saving
const props = defineProps({
  note: { type: Object, default: null },
  saving: { type: Boolean, default: false },
  // a save error from the page, shown in the dialog (FE13 review)
  serverError: { type: String, default: '' },
});
const emit = defineEmits(['save', 'close']);
const { t } = useI18n();

const form = reactive({
  title: props.note?.title ?? '',
  description: props.note?.description ?? '',
  priority_id: Number(props.note?.priority_id) || 2,
});
const errors = reactive({ title: '', description: '' });
const editing = computed(() => Boolean(props.note?.note_id));

function save() {
  errors.title = form.title.trim() ? '' : t('notes.titleNeeded');
  errors.description = form.description.trim() ? '' : t('notes.textNeeded');
  if (errors.title || errors.description) return;
  emit('save', { title: form.title.trim(), description: form.description.trim(), priority_id: form.priority_id });
}
</script>

<template>
  <UiDialog :open="true" :title="editing ? t('notes.editTitle') : t('notes.newTitle')" :close-on-backdrop="false" keep-on-field-escape
    @update:open="emit('close')">
    <form id="note-form" class="note-form" novalidate @submit.prevent="save">
      <UiField v-slot="field" id="note-title" :label="t('notes.title')" :error="errors.title">
        <UiInput :id="field.id" v-model="form.title" :invalid="field.invalid" :described-by="field.describedBy" maxlength="120" @input="errors.title = ''" />
      </UiField>
      <UiField v-slot="field" id="note-description" :label="t('notes.text')" :error="errors.description">
        <UiTextarea :id="field.id" v-model="form.description" :rows="6" :invalid="field.invalid" :described-by="field.describedBy" @input="errors.description = ''" />
      </UiField>
      <UiField v-slot="field" id="note-priority" :label="t('toolbar.priority')">
        <select :id="field.id" v-model.number="form.priority_id" class="ui-control">
          <option v-for="priority in PRIORITIES" :key="priority.id" :value="priority.id">{{ priority.label }}</option>
        </select>
      </UiField>
      <p v-if="serverError" class="note-form__error" role="alert">{{ serverError }}</p>
    </form>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="note-form" variant="primary" :loading="saving">{{ editing ? t('form.save') : t('notes.create') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.note-form { display: grid; gap: var(--sp-4); }
.note-form__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
</style>
