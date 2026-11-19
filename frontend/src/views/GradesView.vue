<script setup>
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Award, ClipboardCheck, FileText } from '@lucide/vue';
import { useDocumentStore } from '@/stores/entities/documentStore';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import { formatBytes, formatDate, formatDay, personName } from '@/components/documents/documentFiles';

// UC-13 "Note einsehen" (M27): the student's graded documents with grade,
// task, teacher and feedback. #147 FE13: cards in both languages, the whole
// feedback in a dialog. M25 (Q19): data through the store.
const { t, locale } = useI18n();
const documentStore = useDocumentStore();
const grades = ref([]);
const loading = ref(true);
const failed = ref(false);
const selected = ref(null);

const teacher = (grade) => personName(grade.graded_by);
const day = (date) => formatDay(date, locale.value);

async function load() {
  loading.value = true;
  failed.value = false;
  try {
    grades.value = await documentStore.fetchMyGrades();
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(load);
</script>

<template>
  <div class="grades ds">
    <header class="grades__head">
      <h1>{{ t('grades.title') }}</h1>
      <p class="grades__sub">{{ t('grades.sub') }}</p>
    </header>

    <p v-if="loading" class="grades__state" role="status">{{ t('grades.loading') }}</p>
    <div v-else-if="failed" class="grades__error" role="alert">
      <span>{{ t('grades.loadError') }}</span>
      <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
    </div>
    <UiEmptyState v-else-if="!grades.length" :icon="Award" :title="t('grades.emptyTitle')" :text="t('grades.emptyText')" />
    <ul v-else class="grades__list">
      <li v-for="grade in grades" :key="grade.document_id">
        <!-- named by its visible content (axe label-content-name-mismatch) -->
        <button type="button" class="grade-card" @click="selected = grade">
          <span class="grade-card__top">
            <span class="grade-card__title">
              <span class="grade-card__name">{{ grade.name }}</span>
              <span v-if="grade.task_title" class="grade-card__task"><ClipboardCheck aria-hidden="true" />{{ grade.task_title }}</span>
            </span>
            <span class="grade-card__value num">{{ grade.grade || '–' }}</span>
          </span>
          <span class="grade-card__meta">{{ [day(grade.graded_at), teacher(grade)].filter(Boolean).join(' · ') }}</span>
          <span v-if="grade.feedback" class="grade-card__feedback">{{ grade.feedback }}</span>
        </button>
      </li>
    </ul>

    <UiDialog :open="Boolean(selected)" :title="t('grades.detail')" @update:open="selected = null">
      <dl v-if="selected" class="grade-detail">
        <div><dt>{{ t('grades.document') }}</dt><dd><FileText aria-hidden="true" />{{ selected.name }} <small class="num">{{ formatBytes(selected.file_size) }}</small></dd></div>
        <div v-if="selected.task_title"><dt>{{ t('grades.task') }}</dt><dd>{{ selected.task_title }}</dd></div>
        <div><dt>{{ t('grades.grade') }}</dt><dd class="grade-detail__value num">{{ selected.grade || '–' }}</dd></div>
        <div><dt>{{ t('grades.by') }}</dt><dd>{{ teacher(selected) || t('documents.unknown') }} <small class="num">{{ formatDate(selected.graded_at, locale) }}</small></dd></div>
        <div v-if="selected.feedback"><dt>{{ t('documents.feedbackLabel') }}</dt><dd class="grade-detail__feedback">{{ selected.feedback }}</dd></div>
      </dl>
    </UiDialog>
  </div>
</template>

<style scoped>
.grades { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.grades__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.grades__sub { margin: 2px 0 0; color: var(--text-muted); }
.grades__state { margin: 0; color: var(--text-muted); }
.grades__error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.grades__list { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: var(--sp-3); margin: 0; padding: 0; list-style: none; }
.grade-card { display: grid; gap: var(--sp-2); width: 100%; height: 100%; padding: var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.grade-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-1); }
.grade-card:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.grade-card__top { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--sp-3); }
.grade-card__title { display: grid; gap: 2px; min-width: 0; }
.grade-card__name { overflow: hidden; font-size: var(--fs-md); font-weight: 650; text-overflow: ellipsis; overflow-wrap: anywhere; }
.grade-card__task { display: inline-flex; align-items: center; gap: 4px; color: var(--text-muted); font-size: var(--fs-sm); }
.grade-card__task svg { width: 14px; height: 14px; }
.grade-card__value { display: grid; place-items: center; min-width: 44px; height: 44px; padding: 0 var(--sp-2); flex: none; border-radius: var(--r-control); background: var(--st-done-bg); color: var(--st-done); font-size: var(--fs-xl); font-weight: 700; }
.grade-card__meta { color: var(--text-muted); font-size: var(--fs-xs); }
.grade-card__feedback { display: -webkit-box; overflow: hidden; color: var(--text-2); font-size: var(--fs-sm); -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.grade-detail { display: grid; gap: var(--sp-3); margin: 0; }
.grade-detail div { display: grid; gap: 2px; }
.grade-detail dt { color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.grade-detail dd { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; }
.grade-detail dd svg { width: 16px; height: 16px; color: var(--text-muted); }
.grade-detail small { color: var(--text-muted); }
.grade-detail__value { font-size: var(--fs-2xl); font-weight: 700; color: var(--st-done); }
.grade-detail__feedback { white-space: pre-wrap; }
</style>
