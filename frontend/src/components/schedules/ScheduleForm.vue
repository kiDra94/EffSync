<script setup>
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// GOALS.md M36: a timetable's name and validity. #147 FE14: a UiDialog in
// both languages; the end can't lie before the start; save errors show here
const props = defineProps({
  schedule: { type: Object, default: null },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});
const emit = defineEmits(['save', 'close']);
const { t } = useI18n();

const day = (value) => (value ? String(value).slice(0, 10) : '');
const form = reactive({ name: props.schedule?.name ?? '', valid_from: day(props.schedule?.valid_from), valid_to: day(props.schedule?.valid_to) });
const errors = reactive({ name: '', valid_to: '' });

function save() {
  errors.name = form.name.trim() ? '' : t('schedules.nameNeeded');
  errors.valid_to = form.valid_from && form.valid_to && form.valid_to < form.valid_from ? t('schedules.endBeforeStart') : '';
  if (errors.name || errors.valid_to) return;
  emit('save', {
    ...(props.schedule?.schedule_id && { schedule_id: props.schedule.schedule_id }),
    name: form.name.trim(),
    valid_from: form.valid_from || undefined,
    valid_to: form.valid_to || undefined,
  });
}
</script>

<template>
  <UiDialog :open="true" :title="schedule ? t('schedules.editTitle') : t('schedules.newTitle')" :close-on-backdrop="false" keep-on-field-escape @update:open="emit('close')">
    <form id="schedule-form" class="schedule-form" novalidate @submit.prevent="save">
      <UiField v-slot="field" id="schedule-name" :label="t('schedules.name')" :help="t('schedules.nameHint')" :error="errors.name">
        <UiInput :id="field.id" v-model="form.name" :invalid="field.invalid" :described-by="field.describedBy" maxlength="80" @input="errors.name = ''" />
      </UiField>
      <div class="schedule-form__pair">
        <UiField v-slot="field" id="schedule-from" :label="t('schedules.from')">
          <UiInput :id="field.id" v-model="form.valid_from" type="date" @input="errors.valid_to = ''" />
        </UiField>
        <UiField v-slot="field" id="schedule-to" :label="t('schedules.to')" :error="errors.valid_to">
          <UiInput :id="field.id" v-model="form.valid_to" type="date" :invalid="field.invalid" :described-by="field.describedBy" @input="errors.valid_to = ''" />
        </UiField>
      </div>
      <p v-if="serverError" class="schedule-form__error" role="alert">{{ serverError }}</p>
    </form>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="schedule-form" variant="primary" :loading="saving">{{ t('form.save') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.schedule-form { display: grid; gap: var(--sp-4); }
.schedule-form__pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-3); }
.schedule-form__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
@media (max-width: 480px) { .schedule-form__pair { grid-template-columns: minmax(0, 1fr); } }
</style>
