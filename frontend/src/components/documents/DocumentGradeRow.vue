<script setup>
import { useI18n } from 'vue-i18n';
import { formatDate, personName } from '@/components/documents/documentFiles';

// a graded document's grade and feedback, the table row under it
// (Definition of done: out of DocumentView). #147 FE13: both languages
defineProps({
  document: { type: Object, required: true },
});
const { t, locale } = useI18n();
</script>

<template>
  <tr class="grade-row">
    <td colspan="6">
      <div class="grade-row__card">
        <p class="grade-row__head">
          <span class="grade-row__label">{{ t('documents.grade.title') }}</span>
          <span class="grade-value num">{{ document.grade || '–' }}</span>
          <span v-if="personName(document.graded_by_user)" class="grade-teacher">{{ t('documents.gradedBy', { name: personName(document.graded_by_user) }) }}</span>
          <span v-if="document.graded_at" class="grade-row__date num">{{ formatDate(document.graded_at, locale) }}</span>
        </p>
        <p v-if="document.feedback" class="grade-feedback">{{ document.feedback }}</p>
      </div>
    </td>
  </tr>
</template>

<style scoped>
.grade-row td { padding: 0 var(--sp-3) var(--sp-3); border-bottom: 1px solid var(--border); }
.grade-row__card { display: grid; gap: var(--sp-1); padding: var(--sp-2) var(--sp-3); border-left: 3px solid var(--st-done); border-radius: var(--r-control); background: var(--st-done-bg); }
.grade-row__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--sp-2); margin: 0; font-size: var(--fs-sm); }
.grade-row__label { color: var(--st-done); font-weight: 650; }
.grade-value { font-weight: 700; }
.grade-teacher, .grade-row__date { color: var(--text-muted); }
.grade-feedback { margin: 0; color: var(--text); font-size: var(--fs-sm); white-space: pre-wrap; }
</style>
