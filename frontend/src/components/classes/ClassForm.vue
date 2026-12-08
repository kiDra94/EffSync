<script setup>
import { reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';
import { personName } from '@/components/documents/documentFiles';
import '@/components/ui/ui-control.css';

// GOALS.md M36: a class with a real department, form teacher and schedule.
// #147 FE14: a UiDialog in both languages; save errors show here
const props = defineProps({
  classObj: { type: Object, default: null },
  departments: { type: Array, default: () => [] },
  teachers: { type: Array, default: () => [] },
  schedules: { type: Array, default: () => [] },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});
const emit = defineEmits(['save', 'close']);
const { t } = useI18n();

const form = reactive({
  name: props.classObj?.name ?? '',
  department_id: props.classObj?.department_id ?? null,
  head_teacher_id: props.classObj?.head_teacher_id ?? null,
  schedule_id: props.classObj?.schedule_id ?? null,
});
const nameError = ref('');

function save() {
  nameError.value = form.name.trim() ? '' : t('classes.nameNeeded');
  if (nameError.value) return;
  emit('save', { ...(props.classObj?.class_id && { class_id: props.classObj.class_id }), ...form, name: form.name.trim() });
}
</script>

<template>
  <UiDialog :open="true" :title="classObj ? t('classes.editTitle') : t('classes.newTitle')" :close-on-backdrop="false" keep-on-field-escape @update:open="emit('close')">
    <form id="class-form" class="class-form" novalidate @submit.prevent="save">
      <UiField v-slot="field" id="class-name" :label="t('classes.name')" :help="t('classes.nameHint')" :error="nameError">
        <UiInput :id="field.id" v-model="form.name" :invalid="field.invalid" :described-by="field.describedBy" maxlength="40" @input="nameError = ''" />
      </UiField>
      <UiField v-slot="field" id="class-department" :label="t('classes.department')">
        <select :id="field.id" v-model="form.department_id" class="ui-control">
          <option :value="null">{{ t('classes.none') }}</option>
          <option v-for="dept in departments" :key="dept.department_id" :value="dept.department_id">{{ dept.name }}</option>
        </select>
      </UiField>
      <UiField v-slot="field" id="class-head" :label="t('classes.head')">
        <select :id="field.id" v-model="form.head_teacher_id" class="ui-control">
          <option :value="null">{{ t('classes.none') }}</option>
          <option v-for="teacher in teachers" :key="teacher.user_id" :value="teacher.user_id">{{ personName(teacher) }}</option>
        </select>
      </UiField>
      <UiField v-slot="field" id="class-schedule" :label="t('classes.tab.schedule')">
        <select :id="field.id" v-model="form.schedule_id" class="ui-control">
          <option :value="null">{{ t('classes.none') }}</option>
          <option v-for="schedule in schedules" :key="schedule.schedule_id" :value="schedule.schedule_id">{{ schedule.name }}</option>
        </select>
      </UiField>
      <p v-if="serverError" class="class-form__error" role="alert">{{ serverError }}</p>
    </form>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="class-form" variant="primary" :loading="saving">{{ t('form.save') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.class-form { display: grid; gap: var(--sp-4); }
.class-form__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
</style>
