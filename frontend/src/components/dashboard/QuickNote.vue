<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useNoteStore } from '@/stores/entities/noteStore';
import { formatDay } from '@/components/documents/documentFiles';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// #147 FE7 (frame 1-2): a thought straight into the notes (private use, PRODUCT.md).
// The user's check (2026-12-15): at the top of the side column, with the
// newest notes under it; one opens on the notes page.
const RECENT = 4;
const { t, locale } = useI18n();
const noteStore = useNoteStore();
const text = ref('');
const saving = ref(false);
const result = ref(null);

// newest first: last change, else creation, else the higher id
const stamp = (note) => new Date(note.updated_at ?? note.created_at ?? 0).getTime();
const recent = computed(() => [...(noteStore.notes ?? [])]
  .sort((a, b) => stamp(b) - stamp(a) || b.note_id - a.note_id)
  .slice(0, RECENT));

async function save() {
  const description = text.value.trim();
  if (!description) return;
  saving.value = true;
  result.value = null;
  try {
    // the note's title is stored as written, in the language of the moment
    await noteStore.addNote({ title: t('dashboard.quickNoteTitle'), description });
    text.value = '';
    result.value = 'saved';
  } catch (error) {
    console.error('Fehler beim Speichern der schnellen Notiz:', error);
    result.value = 'failed';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UiPanel :title="t('dashboard.quickNote')">
    <!-- the user's check (2026-12-15): the heading leads to the notes page -->
    <template #title>
      <router-link :to="{ name: 'NoteLists' }" class="quick-note__heading" data-test="quick-note-heading">{{ t('dashboard.quickNote') }}</router-link>
    </template>
    <template #actions>
      <router-link :to="{ name: 'NoteLists' }" class="panel-link">{{ t('dashboard.allNotes') }}</router-link>
    </template>
    <form class="quick-note" @submit.prevent="save">
      <UiInput v-model="text" :aria-label="t('dashboard.quickNote')" :placeholder="t('dashboard.quickNotePlaceholder')" maxlength="500" />
      <UiButton type="submit" :loading="saving">{{ t('dashboard.save') }}</UiButton>
    </form>
    <p v-if="result === 'saved'" class="quick-note__ok" role="status">{{ t('dashboard.quickNoteSaved') }}</p>
    <p v-if="result === 'failed'" class="quick-note__error" role="alert">{{ t('dashboard.quickNoteError') }}</p>

    <h3 class="recent__title">{{ t('dashboard.recentNotes') }}</h3>
    <p v-if="recent.length === 0" class="panel-empty">{{ t('dashboard.noNotes') }}</p>
    <ul v-else class="recent" data-test="recent-notes">
      <li v-for="note in recent" :key="note.note_id">
        <router-link :to="{ name: 'NoteLists', query: { note: note.note_id } }" class="recent__item">
          <span class="recent__head">
            <span class="recent__name">{{ note.title || t('dashboard.quickNoteTitle') }}</span>
            <span class="recent__date num">{{ formatDay(note.updated_at ?? note.created_at, locale) }}</span>
          </span>
          <span v-if="note.description" class="recent__text">{{ note.description }}</span>
        </router-link>
      </li>
    </ul>
  </UiPanel>
</template>

<style scoped src="./dashboard-panel.css"></style>
<style scoped>
.quick-note__heading { color: inherit; text-decoration: none; }
.quick-note__heading:hover { color: var(--primary-text); text-decoration: underline; }
.quick-note { display: flex; gap: var(--sp-2); }
.quick-note > :first-child { flex: 1; }
.quick-note__ok, .quick-note__error { margin: var(--sp-2) 0 0; font-size: var(--fs-sm); }
.quick-note__ok { color: var(--st-done); }
.quick-note__error { color: var(--st-overdue); }
.recent__title { margin: var(--sp-4) 0 var(--sp-1); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.recent { margin: 0; padding: 0; list-style: none; }
.recent li + li { border-top: 1px solid var(--border); }
.recent__item { display: grid; gap: 2px; padding: var(--sp-2) var(--sp-1); border-radius: var(--r-control); color: var(--text); text-decoration: none; }
.recent__item:hover { background: var(--bg-hover); color: var(--text); text-decoration: none; }
.recent__head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--sp-3); }
.recent__name { min-width: 0; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.recent__date { flex: none; color: var(--text-muted); font-size: var(--fs-xs); }
/* one line of the text, the rest is on the notes page */
.recent__text { overflow: hidden; color: var(--text-muted); font-size: var(--fs-sm); text-overflow: ellipsis; white-space: nowrap; }
</style>
