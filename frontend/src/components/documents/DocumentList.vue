<script setup>
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Download, Eye, FileText, GraduationCap, Pencil, Trash2 } from '@lucide/vue';
import DocumentGradeRow from '@/components/documents/DocumentGradeRow.vue';
import { formatBytes, formatDate, gradeSummary, simpleType, uploaderLabel, uploaderRole } from '@/components/documents/documentFiles';
import '@/components/ui/ui-control.css';

// #147 FE13: the documents as a table (on phones as cards): name and date,
// type, size, uploader, the grade, and the actions each one's permissions
// allow (T96); a name is changed in place. The page does the requests.
const props = defineProps({
  documents: { type: Array, required: true },
  // (doc, name) => error text or '' : the editor stays open with the error (FE13 review)
  rename: { type: Function, required: true },
});
const emit = defineEmits(['open', 'download', 'grade', 'delete']);
const { t, locale } = useI18n();

// the grade's chip computed once per document (FE13 review)
const rows = computed(() => props.documents.map((doc) => ({ doc, grade: gradeSummary(doc) })));

const editing = ref(null);
const draft = ref('');
const renameError = ref('');
const renaming = ref(false);
const editor = ref(null);
async function startRename(doc) {
  editing.value = doc.document_id;
  draft.value = doc.name;
  renameError.value = '';
  await nextTick();
  editor.value?.[0]?.focus();
}
async function saveRename(doc) {
  const name = draft.value.trim();
  if (!name) {
    renameError.value = t('documents.nameNeeded');
    return;
  }
  if (name === doc.name) {
    editing.value = null;
    return;
  }
  renaming.value = true;
  renameError.value = await props.rename(doc, name);
  renaming.value = false;
  if (!renameError.value) editing.value = null;
}
</script>

<template>
  <table class="doc-table">
    <thead>
      <tr>
        <th scope="col">{{ t('documents.col.file') }}</th>
        <th scope="col">{{ t('documents.col.type') }}</th>
        <th scope="col">{{ t('documents.col.size') }}</th>
        <th scope="col">{{ t('documents.col.uploader') }}</th>
        <th scope="col">{{ t('documents.col.grade') }}</th>
        <th scope="col"><span class="visually-hidden">{{ t('documents.col.actions') }}</span></th>
      </tr>
    </thead>
    <tbody>
      <template v-for="{ doc, grade } in rows" :key="doc.document_id">
        <tr class="doc-row">
          <td class="doc-row__file">
            <FileText class="doc-row__icon" aria-hidden="true" />
            <form v-if="editing === doc.document_id" class="doc-row__rename" @submit.prevent="saveRename(doc)">
              <input ref="editor" v-model="draft" class="ui-control rename-input" maxlength="255" :aria-label="t('documents.newName')"
                :aria-invalid="renameError ? 'true' : undefined" @keydown.enter.prevent="saveRename(doc)" @keydown.esc.prevent="editing = null" @input="renameError = ''" />
              <button type="submit" class="doc-row__link is-primary" :disabled="renaming">{{ t('form.save') }}</button>
              <button type="button" class="doc-row__link" @click="editing = null">{{ t('form.cancel') }}</button>
              <span v-if="renameError" class="doc-row__error" role="alert">{{ renameError }}</span>
            </form>
            <span v-else class="doc-row__title">
              <span class="doc-row__name">{{ doc.name }}</span>
              <span class="doc-row__date num">{{ formatDate(doc.created_at, locale) }}</span>
            </span>
          </td>
          <td :data-label="t('documents.col.type')"><span class="doc-row__kind">{{ t(simpleType(doc.mime_type)) }}</span></td>
          <td :data-label="t('documents.col.size')" class="num doc-row__muted">{{ formatBytes(doc.file_size) }}</td>
          <td :data-label="t('documents.col.uploader')">
            <span class="doc-row__uploader">{{ uploaderLabel(doc) || t('documents.unknown') }}<small>{{ t(uploaderRole(doc)) }}</small></span>
          </td>
          <td :data-label="t('documents.col.grade')"><span class="doc-row__grade" :class="`tone-${grade.tone}`">{{ t(grade.key, grade.params) }}</span></td>
          <td class="doc-row__actions">
            <button type="button" :title="t('documents.open')" :aria-label="t('documents.openNamed', { name: doc.name })" @click="emit('open', doc)"><Eye aria-hidden="true" /></button>
            <button type="button" :title="t('documents.download')" :aria-label="t('documents.downloadNamed', { name: doc.name })" @click="emit('download', doc)"><Download aria-hidden="true" /></button>
            <button v-if="doc.permissions?.can_edit" type="button" :title="t('documents.rename')" :aria-label="t('documents.renameNamed', { name: doc.name })" @click="startRename(doc)"><Pencil aria-hidden="true" /></button>
            <button v-if="doc.permissions?.can_grade" type="button" :title="t('documents.grade.action')" :aria-label="t('documents.gradeNamed', { name: doc.name })" @click="emit('grade', doc)"><GraduationCap aria-hidden="true" /></button>
            <button v-if="doc.permissions?.can_delete" type="button" class="is-danger" :title="t('documents.delete')" :aria-label="t('documents.deleteNamed', { name: doc.name })" @click="emit('delete', doc)"><Trash2 aria-hidden="true" /></button>
          </td>
        </tr>
        <DocumentGradeRow v-if="doc.grade || doc.feedback" :document="doc" />
      </template>
    </tbody>
  </table>
</template>

<style scoped>
.doc-table { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
.doc-table th { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; text-align: left; }
.doc-row td { padding: var(--sp-3); border-bottom: 1px solid var(--border); vertical-align: middle; }
.doc-row:has(+ .grade-row) td { border-bottom: 0; }
.doc-row__file { display: flex; align-items: center; gap: var(--sp-3); min-width: 0; }
.doc-row__icon { width: 20px; height: 20px; flex: none; color: var(--text-muted); }
.doc-row__title { display: grid; min-width: 0; }
.doc-row__name { overflow: hidden; color: var(--text); font-weight: 650; text-overflow: ellipsis; overflow-wrap: anywhere; }
.doc-row__date, .doc-row__muted { color: var(--text-muted); font-size: var(--fs-xs); }
.doc-row__kind { padding: 2px 8px; border-radius: var(--r-full); background: var(--bg-hover); color: var(--text-2); font-size: var(--fs-xs); font-weight: 600; }
.doc-row__uploader { display: grid; }
.doc-row__uploader small { color: var(--text-muted); font-size: var(--fs-xs); }
.doc-row__grade { padding: 2px 8px; border-radius: var(--r-full); font-size: var(--fs-xs); font-weight: 650; white-space: nowrap; }
.tone-done { background: var(--st-done-bg); color: var(--st-done); }
.tone-soon { background: var(--st-soon-bg); color: var(--st-soon); }
.tone-todo { background: var(--st-todo-bg); color: var(--st-todo); }
.doc-row__actions { white-space: nowrap; text-align: right; }
.doc-row__actions button { display: inline-grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-2); cursor: pointer; }
.doc-row__actions button:hover { background: var(--bg-hover); color: var(--text); }
.doc-row__actions button.is-danger:hover { background: var(--st-overdue-bg); color: var(--st-overdue); }
.doc-row__actions button:focus-visible, .doc-row__link:focus-visible { outline: 2px solid var(--focus-ring); }
.doc-row__actions svg { width: 17px; height: 17px; }
.doc-row__rename { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); min-width: 0; flex: 1; }
.doc-row__rename input { flex: 1 1 180px; min-height: 36px; }
.doc-row__link { padding: 4px 6px; border: 0; background: none; color: var(--text-2); font: 600 var(--fs-xs) var(--font); cursor: pointer; }
.doc-row__link.is-primary { color: var(--primary-text); }
.doc-row__error { flex-basis: 100%; color: var(--st-overdue); font-size: var(--fs-xs); font-weight: 600; }

/* phones: each document as a card, the cells under each other */
@media (max-width: 760px) {
  /* the cells carry their labels (data-label); a hidden header row still widened the page */
  .doc-table thead { display: none; }
  .doc-table, .doc-table tbody, .doc-row, .doc-row td { display: block; }
  .doc-row { padding: var(--sp-2) 0; border-bottom: 1px solid var(--border); }
  .doc-row:has(+ .grade-row) { border-bottom: 0; }
  .doc-row td { padding: var(--sp-1) var(--sp-2); border: 0; }
  .doc-row td[data-label] { display: flex; justify-content: space-between; gap: var(--sp-3); }
  .doc-row td.doc-row__file { display: flex; }
  .doc-row td[data-label]::before { content: attr(data-label); color: var(--text-muted); font-size: var(--fs-xs); }
  .doc-row__uploader { text-align: right; }
  .doc-row__actions { text-align: left; }
  :deep(.grade-row), :deep(.grade-row td) { display: block; }
}
</style>
