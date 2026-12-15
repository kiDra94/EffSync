<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { NotebookPen, Pencil, Plus, Search, Trash2 } from '@lucide/vue';
import { useNoteStore } from '@/stores/entities/noteStore';
import { PRIORITIES } from '@/config/priorities';
import { formatDay } from '@/components/documents/documentFiles';
import { serverMessage } from '@/utils/serverMessage';
import PriorityFlag from '@/components/ui/PriorityFlag.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import NoteForm from '@/components/notes/NoteForm.vue';
import NoteDeleteDialog from '@/components/notes/NoteDeleteDialog.vue';
import '@/components/ui/ui-control.css';

// The personal notes (T111): cards with title, text and priority, search and
// a priority filter; create, edit and delete. #147 FE13: both languages, the
// form and the question as dialogs, an empty state that says how to start.
const { t, locale } = useI18n();
const noteStore = useNoteStore();
const route = useRoute();

const query = ref('');
const priority = ref('');
const editing = ref(null);
const deleting = ref(null);
const saving = ref(false);
const loading = ref(true);
const loadFailed = ref(false);
// errors of the open dialog, shown in it (FE13 review)
const formError = ref('');
const deleteError = ref('');
const removing = ref(false);

const shown = computed(() => {
  const q = query.value.trim().toLowerCase();
  return (noteStore.notes ?? []).filter((note) => (!priority.value || Number(note.priority_id) === Number(priority.value))
    && (!q || [note.title, note.description].some((text) => text?.toLowerCase().includes(q))));
});
const day = (date) => formatDay(date, locale.value);

async function load() {
  loading.value = true;
  loadFailed.value = false;
  try {
    await noteStore.getNotes();
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}
const open = (note) => { formError.value = ''; editing.value = note; };
// ?note=<id> from the overview's newest notes opens that note
onMounted(async () => {
  await load();
  const wanted = Number(route?.query?.note);
  const note = wanted ? noteStore.notes?.find((candidate) => candidate.note_id === wanted) : null;
  if (note) open(note);
});
const askDelete = (note) => { deleteError.value = ''; deleting.value = note; };

// `editing`: {} for a new note, the note itself for an existing one
async function save(data) {
  saving.value = true;
  formError.value = '';
  try {
    if (editing.value?.note_id) await noteStore.editNote(editing.value.note_id, data);
    else await noteStore.addNote(data);
    editing.value = null;
  } catch (error) {
    formError.value = serverMessage(error) ?? t('notes.saveError');
  } finally {
    saving.value = false;
  }
}

// the question stays open until the request is done (FE13 review)
async function remove() {
  removing.value = true;
  deleteError.value = '';
  try {
    await noteStore.removeNote(deleting.value.note_id);
    deleting.value = null;
  } catch (error) {
    deleteError.value = serverMessage(error) ?? t('notes.deleteError');
  } finally {
    removing.value = false;
  }
}
</script>

<template>
  <div class="notes">
    <header class="notes__head">
      <h1>{{ t('notes.page') }}</h1>
      <UiButton variant="primary" data-test="new-note" @click="open({})"><template #icon><Plus aria-hidden="true" /></template>{{ t('notes.new') }}</UiButton>
    </header>

    <div v-if="noteStore.notes?.length" class="notes__tools">
      <label class="notes__search">
        <Search aria-hidden="true" />
        <span class="visually-hidden">{{ t('notes.search') }}</span>
        <input id="note-search" v-model="query" type="search" class="ui-control" :placeholder="t('notes.search')" />
      </label>
      <label class="visually-hidden" for="note-priority-filter">{{ t('toolbar.priority') }}</label>
      <select id="note-priority-filter" v-model="priority" class="ui-control notes__filter">
        <option value="">{{ t('notes.allPriorities') }}</option>
        <option v-for="p in PRIORITIES" :key="p.id" :value="String(p.id)">{{ p.label }}</option>
      </select>
    </div>

    <p v-if="loading" class="notes__state" role="status">{{ t('notes.loading') }}</p>
    <div v-else-if="loadFailed" class="notes__message" role="alert">
      <span>{{ t('notes.loadError') }}</span>
      <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
    </div>
    <UiEmptyState v-else-if="!noteStore.notes?.length" :icon="NotebookPen" :title="t('notes.emptyTitle')" :text="t('notes.emptyText')">
      <UiButton variant="primary" @click="open({})">{{ t('notes.first') }}</UiButton>
    </UiEmptyState>
    <p v-else-if="!shown.length" class="notes__state">{{ t('notes.noMatch') }}</p>
    <ul v-else class="notes__list">
      <li v-for="note in shown" :key="note.note_id" class="note-card">
        <div class="note-card__head">
          <h2>{{ note.title }}</h2>
          <span class="note-card__actions">
            <button type="button" :title="t('notes.edit')" :aria-label="t('notes.editNamed', { title: note.title })" @click="open(note)"><Pencil aria-hidden="true" /></button>
            <button type="button" class="is-danger" :title="t('notes.delete')" :aria-label="t('notes.deleteNamed', { title: note.title })" @click="askDelete(note)"><Trash2 aria-hidden="true" /></button>
          </span>
        </div>
        <p class="note-card__text">{{ note.description }}</p>
        <p class="note-card__meta">
          <PriorityFlag v-if="note.priority_id" :priority="note.priority_id" />
          <span class="num">{{ day(note.updated_at || note.created_at) }}</span>
        </p>
      </li>
    </ul>

    <NoteForm v-if="editing" :note="editing.note_id ? editing : null" :saving="saving" :server-error="formError" @save="save" @close="editing = null" />
    <NoteDeleteDialog v-if="deleting" :note="deleting" :busy="removing" :error="deleteError" @delete="remove" @close="deleting = null" />
  </div>
</template>

<style scoped>
.notes { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.notes__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.notes__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.notes__tools { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.notes__search { position: relative; flex: 1 1 240px; }
.notes__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.notes__search input { padding-left: 36px; }
.notes__filter { width: auto; flex: 0 1 220px; }
.notes__message { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.notes__state { margin: 0; color: var(--text-muted); }
.notes__list { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--sp-3); margin: 0; padding: 0; list-style: none; }
.note-card { display: grid; grid-template-rows: auto 1fr auto; gap: var(--sp-2); padding: var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.note-card__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--sp-2); }
.note-card h2 { margin: 0; font-size: var(--fs-md); font-weight: 650; overflow-wrap: anywhere; }
.note-card__actions { display: flex; flex: none; margin: -6px -6px 0 0; }
.note-card__actions button { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-muted); cursor: pointer; }
.note-card__actions button:hover { background: var(--bg-hover); color: var(--text); }
.note-card__actions button.is-danger:hover { background: var(--st-overdue-bg); color: var(--st-overdue); }
.note-card__actions button:focus-visible { outline: 2px solid var(--focus-ring); }
.note-card__actions svg { width: 16px; height: 16px; }
.note-card__text { display: -webkit-box; margin: 0; overflow: hidden; color: var(--text-2); white-space: pre-wrap; -webkit-line-clamp: 6; -webkit-box-orient: vertical; }
.note-card__meta { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-2); margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
</style>
