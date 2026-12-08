<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { FolderOpen, SearchX, Upload } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { useDocumentStore } from '@/stores/entities/documentStore';
import { useTaskStore } from '@/stores/entities/taskStore';
import { serverMessage, messageText } from '@/utils/serverMessage';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import DocumentUploadPanel from '@/components/documents/DocumentUploadPanel.vue';
import DocumentList from '@/components/documents/DocumentList.vue';
import DocumentFilters from '@/components/documents/DocumentFilters.vue';
import DocumentGradeDialog from '@/components/documents/DocumentGradeDialog.vue';
import { NO_DOCUMENT_FILTERS, fileNameFromResponse, fileProblem, filterDocuments, isPreviewable, openBlob, saveBlob } from '@/components/documents/documentFiles';

// The documents (UC-13, UC-23; T08, T73, T74, T96): upload (25 MB, the
// formats, optionally linked to a task), the list with the actions each
// document's permissions allow, renaming, grading and deleting.
// #147 FE13: split into the upload area, the list and the grade parts; both
// languages; deleting asks in a dialog. M25 (Q19): data through stores.
const { t } = useI18n();
const documentStore = useDocumentStore();
const taskStore = useTaskStore();
const authStore = useAuthStore();
const route = useRoute();

const documents = ref([]);
// #147 follow-up: search, task, grade state and order, on the loaded list
const filters = ref({ ...NO_DOCUMENT_FILTERS });
const shown = computed(() => filterDocuments(documents.value, filters.value));
// the tasks the documents are linked to, by their titles where known
const filterTasks = computed(() => {
  const ids = [...new Set(documents.value.flatMap((doc) => doc.linked_task_ids ?? []).map(Number))];
  const titleOf = (id) => tasks.value.find((task) => Number(task.task_id) === id)?.title ?? t('documents.filter.taskNumber', { id });
  return ids.map((id) => ({ value: id, label: titleOf(id) })).sort((a, b) => a.label.localeCompare(b.label));
});
const resetFilters = () => { filters.value = { ...NO_DOCUMENT_FILTERS }; };
// a task whose last document is gone leaves the filter (follow-up review)
watch(filterTasks, (options) => {
  const { task } = filters.value;
  if (task !== 'all' && task !== 'none' && !options.some((option) => String(option.value) === String(task))) {
    filters.value = { ...filters.value, task: 'all' };
  }
});
const tasks = ref([]);
const selectedTaskId = ref('');
const loading = ref(true);
const uploading = ref(false);
const savingGrade = ref(false);
// { tone: 'alert' | 'status', key | text } (messageText)
const message = ref(null);
const grading = ref(null);
const deleting = ref(null);
// errors of the open dialogs, shown in them (FE13 review)
const gradeError = ref('');
const deleteError = ref('');
const removing = ref(false);
const uploadPanel = ref(null);

const role = computed(() => String(authStore.userRole || '').toLowerCase().trim());
const isStudent = computed(() => role.value === 'student');
const canUpload = computed(() => ['student', 'teacher', 'admin', 'superuser'].includes(role.value));
const roleHint = computed(() => {
  if (isStudent.value) return t('documents.hintStudent');
  if (['teacher', 'admin', 'superuser'].includes(role.value)) return t('documents.hintStaff');
  return t('documents.hintRead');
});

// a student links uploads to their own, assigned or member tasks only
const taskOptions = computed(() => {
  if (!isStudent.value) return tasks.value;
  const me = Number(authStore.userId);
  return tasks.value.filter((task) => Number(task.assigned_to) === me || Number(task.created_by) === me
    || (task.task_members ?? []).some((member) => Number(member.user_id) === me));
});

let messageTimer = null;
function say(tone, content) {
  clearTimeout(messageTimer);
  message.value = { tone, ...content };
  if (tone === 'status') messageTimer = setTimeout(() => { message.value = null; }, 4000);
}
const fail = (error, key) => say('alert', serverMessage(error) ? { text: serverMessage(error) } : { key });
const replace = (updated) => {
  documents.value = documents.value.map((doc) => (doc.document_id === updated.document_id ? updated : doc));
};

async function loadDocuments() {
  loading.value = true;
  try {
    documents.value = await documentStore.fetchDocuments();
  } catch (error) {
    fail(error, 'documents.loadError');
  } finally {
    loading.value = false;
  }
}

async function loadTasks() {
  try {
    await taskStore.getTasks();
    tasks.value = taskStore.tasks;
  } catch {
    // the upload works without a task link
    tasks.value = [];
  }
}

onMounted(() => {
  const queryTaskId = route.query?.taskId;
  if (typeof queryTaskId === 'string' && queryTaskId.trim()) selectedTaskId.value = queryTaskId;
  return Promise.all([loadDocuments(), loadTasks()]);
});

// T08: the browser checks size and format first; the backend checks again
async function upload(file) {
  const problem = fileProblem(file);
  if (problem) {
    say('alert', { key: problem });
    return;
  }
  uploading.value = true;
  message.value = null;
  try {
    const created = await documentStore.uploadDocument(file, selectedTaskId.value || undefined);
    documents.value = [created, ...documents.value.filter((doc) => doc.document_id !== created.document_id)];
    // the new file stays in sight, even if the filters would hide it (follow-up review)
    if (!filterDocuments([created], filters.value).length) resetFilters();
    say('status', { key: 'documents.uploaded' });
  } catch (error) {
    fail(error, 'documents.uploadError');
  } finally {
    uploading.value = false;
  }
}

// the list keeps its editor open with the error ('' when it worked)
async function rename(doc, name) {
  try {
    replace(await documentStore.renameDocument(doc.document_id, name));
    say('status', { key: 'documents.renamed' });
    return '';
  } catch (error) {
    return serverMessage(error) ?? t('documents.renameError');
  }
}

async function saveGrade(form) {
  savingGrade.value = true;
  try {
    replace(await documentStore.gradeDocument(grading.value.document_id, { grade: form.grade || undefined, feedback: form.feedback || undefined }));
    grading.value = null;
    say('status', { key: 'documents.graded' });
  } catch (error) {
    gradeError.value = serverMessage(error) ?? t('documents.gradeError');
  } finally {
    savingGrade.value = false;
  }
}

// the question stays open until the request is done (FE13 review)
async function confirmDelete() {
  const doc = deleting.value;
  removing.value = true;
  deleteError.value = '';
  try {
    await documentStore.deleteDocument(doc.document_id);
    documents.value = documents.value.filter((entry) => entry.document_id !== doc.document_id);
    deleting.value = null;
    say('status', { key: 'documents.deleted' });
  } catch (error) {
    deleteError.value = serverMessage(error) ?? t('documents.deleteError');
  } finally {
    removing.value = false;
  }
}
const askGrade = (doc) => { gradeError.value = ''; grading.value = doc; };
const askDelete = (doc) => { deleteError.value = ''; deleting.value = doc; };

// images, text and PDFs open in the browser, the rest is downloaded
async function open(doc) {
  try {
    const response = await documentStore.fetchDocumentBinary(doc.document_id);
    const fileName = fileNameFromResponse(response, doc.name);
    if (isPreviewable(String(response.data?.type || doc.mime_type || '').toLowerCase())) {
      openBlob(response.data, fileName);
      return;
    }
    saveBlob(response.data, fileName);
    say('status', { key: 'documents.downloadedInstead' });
  } catch (error) {
    fail(error, 'documents.openError');
  }
}

async function download(doc) {
  try {
    const response = await documentStore.fetchDocumentBinary(doc.document_id);
    saveBlob(response.data, fileNameFromResponse(response, doc.name));
  } catch (error) {
    fail(error, 'documents.downloadError');
  }
}
</script>

<template>
  <div class="documents">
    <header class="documents__head">
      <div>
        <h1>{{ t('documents.title') }}</h1>
        <p class="documents__sub">{{ roleHint }}</p>
      </div>
      <UiButton v-if="canUpload" variant="primary" :loading="uploading" @click="uploadPanel?.choose()">
        <template #icon><Upload aria-hidden="true" /></template>{{ t('documents.upload') }}
      </UiButton>
    </header>

    <p v-if="message" class="documents__message" :class="`is-${message.tone}`" :role="message.tone">{{ messageText(message, t) }}</p>

    <DocumentUploadPanel v-if="canUpload" ref="uploadPanel" v-model="selectedTaskId" :tasks="taskOptions" :uploading="uploading" @pick="upload" />

    <section class="documents__list" :aria-label="t('documents.title')">
      <p v-if="loading" class="documents__loading" role="status">{{ t('documents.loading') }}</p>
      <UiEmptyState v-else-if="!documents.length" :icon="FolderOpen" :title="t('documents.emptyTitle')"
        :text="isStudent ? t('documents.emptyStudent') : t('documents.emptyStaff')" />
      <template v-else>
        <DocumentFilters v-model="filters" :tasks="filterTasks" class="documents__filters" />
        <UiEmptyState v-if="!shown.length" :icon="SearchX" :title="t('documents.filter.noneTitle')" :text="t('documents.filter.noneText')">
          <UiButton @click="resetFilters">{{ t('documents.filter.reset') }}</UiButton>
        </UiEmptyState>
        <DocumentList v-else :documents="shown" :rename="rename" @open="open" @download="download"
          @grade="askGrade" @delete="askDelete" />
      </template>
    </section>

    <DocumentGradeDialog v-if="grading" :document="grading" :saving="savingGrade" :server-error="gradeError" @close="grading = null" @save="saveGrade" />
    <UiDialog :open="Boolean(deleting)" :title="t('documents.deleteTitle')" size="sm" @update:open="deleting = null">
      <p class="documents__confirm">{{ t('documents.deleteText', { name: deleting?.name }) }}</p>
      <p v-if="deleteError" class="documents__confirm is-error" role="alert">{{ deleteError }}</p>
      <template #footer>
        <UiButton @click="deleting = null">{{ t('form.cancel') }}</UiButton>
        <UiButton variant="danger" data-test="confirm-delete" :loading="removing" @click="confirmDelete">{{ t('documents.delete') }}</UiButton>
      </template>
    </UiDialog>
  </div>
</template>

<style scoped>
.documents { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.documents__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.documents__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.documents__sub { margin: 2px 0 0; color: var(--text-muted); }
.documents__message { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); font-size: var(--fs-sm); font-weight: 600; }
.documents__message.is-alert { background: var(--st-overdue-bg); color: var(--st-overdue); }
.documents__message.is-status { background: var(--st-done-bg); color: var(--st-done); }
.documents__list { min-width: 0; overflow-x: auto; padding: var(--sp-2) var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.documents__filters { margin: var(--sp-2) 0 var(--sp-3); }
.documents__loading { margin: var(--sp-4); color: var(--text-muted); }
.documents__confirm { margin: 0; overflow-wrap: anywhere; }
.documents__confirm.is-error { margin-top: var(--sp-3); color: var(--st-overdue); font-weight: 600; }
</style>
