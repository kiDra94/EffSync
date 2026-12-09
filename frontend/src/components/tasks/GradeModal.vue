<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDocumentStore } from '@/stores/entities/documentStore';
import { serverMessage } from '@/utils/serverMessage';
import { documentList, submissionsOf } from '@/components/documents/documentFiles';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import UiButton from '@/components/ui/UiButton.vue';
import '@/components/ui/ui-control.css';

// UC-13, T74: a teacher grades a task's submission from the board's menu; the
// backend then locks the task for that student. #147 FE10: a UiDialog in both
// languages; the submissions by linked_task_ids (task_documents never came)
const props = defineProps({ task: { type: Object, required: true } });
const emit = defineEmits(['close', 'saved']);
const { t } = useI18n();
const documentStore = useDocumentStore();
const MAX_FEEDBACK = 2000;

const documents = ref([]);
const selectedId = ref(null);
const grade = ref('');
const feedback = ref('');
const loading = ref(true);
const saving = ref(false);
const message = ref(null);
// after a grade: no second one while the dialog closes (FE10 review)
const done = ref(false);
let closeTimer = null;
onBeforeUnmount(() => clearTimeout(closeTimer));

const canSave = computed(() => !saving.value && !done.value && selectedId.value != null && Boolean(grade.value.trim() || feedback.value.trim()));

onMounted(async () => {
  try {
    // #153 FG2 (G5): the server filters by the task; submissionsOf stays as the check
    const answer = await documentStore.fetchDocuments({ taskId: props.task.task_id });
    documents.value = submissionsOf(documentList(answer), props.task.task_id);
    selectedId.value = documents.value[0]?.document_id ?? null;
  } catch {
    message.value = { tone: 'alert', text: t('gradeModal.loadError') };
  } finally {
    loading.value = false;
  }
});

async function save() {
  if (!canSave.value) return;
  saving.value = true;
  message.value = null;
  try {
    await documentStore.gradeDocument(selectedId.value, { grade: grade.value.trim() || null, feedback: feedback.value.trim() || null });
    message.value = { tone: 'status', text: t('gradeModal.saved') };
    done.value = true;
    closeTimer = setTimeout(() => {
      emit('saved');
      emit('close');
    }, 1000);
  } catch (error) {
    message.value = { tone: 'alert', text: serverMessage(error) ?? t('detail.gradeError') };
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UiDialog :open="true" :title="t('gradeModal.title', { title: task.title })" @update:open="emit('close')">
    <div class="grade-modal">
      <p v-if="loading" class="grade-modal__muted">{{ t('gradeModal.loading') }}</p>
      <p v-else-if="documents.length === 0" class="grade-modal__muted">{{ t('gradeModal.none') }}</p>
      <UiField v-else v-slot="field" id="document-select" :label="t('gradeModal.document')">
        <select :id="field.id" v-model="selectedId" class="ui-control">
          <option v-for="doc in documents" :key="doc.document_id" :value="doc.document_id">{{ doc.name }}</option>
        </select>
      </UiField>
      <UiField v-slot="field" id="grade" :label="t('gradeModal.grade')" :help="t('gradeModal.gradeHint')">
        <UiInput :id="field.id" v-model="grade" :described-by="field.describedBy" maxlength="20" />
      </UiField>
      <UiField v-slot="field" id="feedback" :label="t('gradeModal.feedback')" :help="t('gradeModal.count', { n: feedback.length, max: MAX_FEEDBACK })">
        <UiTextarea :id="field.id" v-model="feedback" :rows="6" :described-by="field.describedBy" :maxlength="MAX_FEEDBACK" />
      </UiField>
      <p class="grade-modal__note">{{ t('gradeModal.lockNote') }}</p>
      <p v-if="message" :role="message.tone" class="grade-modal__message" :class="`is-${message.tone}`">{{ message.text }}</p>
    </div>
    <template #footer>
      <UiButton data-test="cancel" @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton variant="primary" data-test="save-grade" :disabled="!canSave" :loading="saving" @click="save">{{ t('gradeModal.save') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.grade-modal { display: grid; gap: var(--sp-4); }
.grade-modal__muted { margin: 0; color: var(--text-muted); }
.grade-modal__note { margin: 0; padding: var(--sp-3); border-radius: var(--r-control); background: var(--st-soon-bg); color: var(--st-soon); font-size: var(--fs-sm); }
.grade-modal__message { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); font-size: var(--fs-sm); }
.grade-modal__message.is-alert { background: var(--st-overdue-bg); color: var(--st-overdue); }
.grade-modal__message.is-status { background: var(--st-done-bg); color: var(--st-done); }
</style>
