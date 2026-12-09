<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { FileText, Upload } from '@lucide/vue';
import { useDocumentStore } from '@/stores/entities/documentStore';
import { fileProblem, uploaderLabel, openBlob, fileNameFromResponse, documentList, submissionsOf } from '@/components/documents/documentFiles';
import { serverMessage } from '@/utils/serverMessage';
import { intlLocale } from '@/i18n';
import DocumentGradeDialog from '@/components/documents/DocumentGradeDialog.vue';

// #147 FE9 (frame 6-2; UC-13, UC-23): the task's submissions. A student sees
// their own and uploads to the task (25 MB, the documents page's rules); a
// teacher sees all with the grade or "Bewerten".
const props = defineProps({
  taskId: { type: Number, required: true },
  role: { type: String, default: null },
});
const emit = defineEmits(['count']);
const { t, locale } = useI18n();
const documentStore = useDocumentStore();

const all = ref([]);
const loading = ref(true);
const message = ref(null);
const uploading = ref(false);
const grading = ref(null);
const saving = ref(false);

const isStudent = computed(() => props.role === 'student');
const submissions = computed(() => submissionsOf(all.value, props.taskId));
const dateOf = (doc) => (doc.created_at
  ? new Date(doc.created_at).toLocaleString(intlLocale(locale.value), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  : '');

async function load() {
  try {
    // #153 FG2 (G5): only this task's documents from the server
    const answer = await documentStore.fetchDocuments({ taskId: props.taskId });
    all.value = documentList(answer);
  } catch {
    message.value = { tone: 'alert', key: 'detail.submissionsError' };
  } finally {
    loading.value = false;
    emit('count', submissions.value.length);
  }
}

async function upload(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  const problem = fileProblem(file);
  if (problem) {
    message.value = { tone: 'alert', key: problem };
    return;
  }
  uploading.value = true;
  message.value = null;
  try {
    await documentStore.uploadDocument(file, props.taskId);
    message.value = { tone: 'status', key: 'detail.uploaded' };
    await load();
  } catch (error) {
    message.value = { tone: 'alert', text: serverMessage(error) ?? t('detail.uploadError') };
  } finally {
    uploading.value = false;
  }
}

async function open(doc) {
  try {
    const response = await documentStore.fetchDocumentBinary(doc.document_id);
    openBlob(response.data, fileNameFromResponse(response, doc.name));
  } catch {
    message.value = { tone: 'alert', key: 'detail.openError' };
  }
}

async function saveGrade(form) {
  saving.value = true;
  try {
    await documentStore.gradeDocument(grading.value.document_id, { grade: form.grade || undefined, feedback: form.feedback || undefined });
    grading.value = null;
    await load();
  } catch (error) {
    message.value = { tone: 'alert', text: serverMessage(error) ?? t('detail.gradeError') };
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<template>
  <section class="submissions">
    <header class="submissions__head">
      <h3>{{ t('detail.submissions') }} <span class="num">{{ submissions.length }}</span></h3>
      <label v-if="isStudent" class="submissions__upload" data-test="upload">
        <Upload aria-hidden="true" />{{ uploading ? t('detail.uploading') : t('detail.upload') }}
        <input type="file" class="visually-hidden" :disabled="uploading" @change="upload" />
      </label>
    </header>
    <p v-if="message" :role="message.tone" class="submissions__message" :class="`is-${message.tone}`">{{ message.key ? t(message.key) : message.text }}</p>
    <p v-if="!loading && submissions.length === 0" class="submissions__empty">{{ t('detail.noSubmissions') }}</p>
    <ul v-else class="submissions__list">
      <li v-for="doc in submissions" :key="doc.document_id" class="submission">
        <FileText class="submission__icon" aria-hidden="true" />
        <div class="submission__text">
          <button type="button" class="submission__name" @click="open(doc)">{{ doc.name }}</button>
          <span class="submission__meta num">{{ [uploaderLabel(doc), dateOf(doc)].filter(Boolean).join(' · ') }}</span>
        </div>
        <span v-if="doc.grade || doc.feedback" class="submission__grade">{{ doc.grade ? t('detail.grade', { grade: doc.grade }) : t('detail.feedback') }}</span>
        <button v-else-if="doc.permissions?.can_grade && !isStudent" type="button" class="submission__action" data-test="grade" @click="grading = doc">
          {{ t('board.grade') }}
        </button>
        <span v-else class="submission__open">{{ t('detail.open') }}</span>
      </li>
    </ul>
    <DocumentGradeDialog v-if="grading" :document="grading" :saving="saving" @close="grading = null" @save="saveGrade" />
  </section>
</template>

<style scoped>
.submissions { display: grid; gap: var(--sp-3); }
.submissions__head { display: flex; align-items: center; gap: var(--sp-2); }
.submissions__head h3 { margin: 0; font-size: var(--fs-md); font-weight: 650; }
.submissions__head h3 span { margin-left: 4px; color: var(--text-muted); font-weight: 500; }
.submissions__upload { display: inline-flex; align-items: center; gap: 6px; margin: 0 0 0 auto; padding: 6px var(--sp-3); border: 1px solid var(--border-strong); border-radius: var(--r-control); color: var(--text); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.submissions__upload:focus-within { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.submissions__upload svg { width: 16px; height: 16px; }
.submissions__message { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); font-size: var(--fs-sm); }
.submissions__message.is-alert { background: var(--st-overdue-bg); color: var(--st-overdue); }
.submissions__message.is-status { background: var(--st-done-bg); color: var(--st-done); }
.submissions__empty { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.submissions__list { margin: 0; padding: 0; list-style: none; }
.submission { display: flex; align-items: center; gap: var(--sp-3); min-height: 52px; border-bottom: 1px solid var(--border); }
.submission:last-child { border-bottom: 0; }
.submission__icon { flex: none; width: 18px; height: 18px; color: var(--text-2); }
.submission__text { display: grid; flex: 1; min-width: 0; }
.submission__name { padding: 0; border: 0; background: none; color: var(--text); font: 600 var(--fs-sm) var(--font); text-align: left; cursor: pointer; overflow-wrap: anywhere; }
.submission__name:hover { color: var(--primary-text); text-decoration: underline; }
.submission__meta { color: var(--text-muted); font-size: var(--fs-xs); }
.submission__grade { padding: 2px 8px; border-radius: var(--r-chip); background: var(--st-done-bg); color: var(--st-done); font-size: var(--fs-xs); font-weight: 600; }
.submission__action { padding: 6px var(--sp-3); border: 0; border-radius: var(--r-control); background: var(--primary); color: var(--text-on-primary); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.submission__open { color: var(--text-muted); font-size: var(--fs-xs); }
</style>
