<script setup>
import { reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import UiButton from '@/components/ui/UiButton.vue';

// a teacher grades a document: grade and feedback (Definition of done: out of
// DocumentView; T74); the page saves it. #147 FE13: a UiDialog in both languages
const props = defineProps({
  document: { type: Object, required: true },
  saving: { type: Boolean, default: false },
  // a save error from the page, shown here (FE13 review)
  serverError: { type: String, default: '' },
});
const emit = defineEmits(['close', 'save']);
const { t } = useI18n();

const form = reactive({ grade: props.document.grade || '', feedback: props.document.feedback || '' });
const problem = ref('');

function save() {
  const grade = form.grade.trim();
  const feedback = form.feedback.trim();
  if (!grade && !feedback) {
    problem.value = t('documents.gradeNeeded');
    return;
  }
  emit('save', { grade, feedback });
}
</script>

<template>
  <UiDialog :open="true" :title="t('documents.gradeTitle')" :close-on-backdrop="false" keep-on-field-escape @update:open="emit('close')">
    <div class="grade-dialog">
      <p class="grade-dialog__name">{{ document.name }}</p>
      <UiField v-slot="field" id="document-grade" :label="t('documents.gradeLabel')" :help="t('documents.gradeHint')">
        <UiInput :id="field.id" v-model="form.grade" :described-by="field.describedBy" maxlength="32" @input="problem = ''" />
      </UiField>
      <UiField v-slot="field" id="document-feedback" :label="t('documents.feedbackLabel')">
        <UiTextarea :id="field.id" v-model="form.feedback" :rows="5" maxlength="2000" @input="problem = ''" />
      </UiField>
      <p class="grade-dialog__note">{{ t('documents.gradeNote') }}</p>
      <p v-if="problem || serverError" class="grade-dialog__problem" role="alert">{{ problem || serverError }}</p>
    </div>
    <template #footer>
      <UiButton data-test="cancel" @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton variant="primary" data-test="save-grade" :loading="saving" @click="save">{{ t('documents.saveGrade') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.grade-dialog { display: grid; gap: var(--sp-4); }
.grade-dialog__name { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--bg-subtle); font-weight: 600; overflow-wrap: anywhere; }
.grade-dialog__note { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.grade-dialog__problem { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
</style>
