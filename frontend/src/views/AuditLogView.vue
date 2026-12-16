<script setup>
import { onMounted, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { ScrollText } from '@lucide/vue';
import { useAuditLogStore } from '@/stores/entities/auditLogStore';
import { formatDate, personName } from '@/components/documents/documentFiles';
import UiButton from '@/components/ui/UiButton.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';

// T33, UC-32 (M27): the admin's view of the activity log of all tasks; a
// deleted task appears by the text of its entry (decision Q8g).
// #147 FE15: the filter as fields, a table on the tokens, both languages
const { t, locale } = useI18n();
const store = useAuditLogStore();
const filter = reactive({ action: '', from: '', to: '' });
// the pager keeps the filter last sent, not what is typed but unsent (review M27)
let applied = { ...filter };

const load = (page = 1) => store.load({ ...applied, page });
const applyFilter = () => {
  applied = { ...filter };
  return load(1);
};
const userName = (entry) => personName(entry.users) || `#${entry.user_id}`;

onMounted(() => load(1));
</script>

<template>
  <div class="audit">
    <header>
      <h1>{{ t('audit.title') }}</h1>
      <p class="audit__sub">{{ t('audit.sub') }}</p>
    </header>

    <form class="audit__filter" @submit.prevent="applyFilter">
      <UiField v-slot="field" id="audit-action" :label="t('audit.action')" :help="t('audit.actionHint')">
        <UiInput :id="field.id" v-model="filter.action" name="action" maxlength="200" :described-by="field.describedBy" />
      </UiField>
      <UiField v-slot="field" id="audit-from" :label="t('audit.from')">
        <UiInput :id="field.id" v-model="filter.from" name="from" type="date" />
      </UiField>
      <UiField v-slot="field" id="audit-to" :label="t('audit.to')">
        <UiInput :id="field.id" v-model="filter.to" name="to" type="date" />
      </UiField>
      <UiButton type="submit" variant="primary">{{ t('audit.filter') }}</UiButton>
    </form>

    <p v-if="store.error" class="audit__error" role="alert">{{ t(store.error) }}</p>
    <p v-else-if="store.loading" class="audit__state" role="status">{{ t('audit.loading') }}</p>
    <template v-else>
      <div v-if="store.entries.length" class="audit__table">
        <table>
          <thead>
            <tr>
              <th scope="col">{{ t('audit.time') }}</th>
              <th scope="col">{{ t('audit.user') }}</th>
              <th scope="col">{{ t('audit.action') }}</th>
              <th scope="col">{{ t('audit.task') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in store.entries" :key="entry.log_id">
              <td class="num" :data-label="t('audit.time')">{{ formatDate(entry.timestamp, locale) }}</td>
              <td :data-label="t('audit.user')">{{ userName(entry) }}</td>
              <td class="audit__action" :data-label="t('audit.action')">{{ entry.action }}</td>
              <td :data-label="t('audit.task')">
                <span v-if="entry.task_id" class="num">#{{ entry.task_id }}</span>
                <span v-else class="audit__deleted">{{ t('audit.deleted') }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <UiEmptyState v-else :icon="ScrollText" :title="t('audit.emptyTitle')" :text="t('audit.emptyText')" />

      <nav v-if="store.meta.totalPages > 1" class="pager" :aria-label="t('audit.pages')">
        <UiButton size="sm" :disabled="store.meta.page <= 1" @click="load(store.meta.page - 1)">{{ t('audit.newer') }}</UiButton>
        <span class="num">{{ t('audit.page', { page: store.meta.page, pages: store.meta.totalPages }) }}</span>
        <UiButton size="sm" :disabled="store.meta.page >= store.meta.totalPages" @click="load(store.meta.page + 1)">{{ t('audit.older') }}</UiButton>
      </nav>
    </template>
  </div>
</template>

<style scoped>
.audit { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.audit h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.audit__sub { margin: 2px 0 0; color: var(--text-muted); }
.audit__filter { display: grid; grid-template-columns: minmax(0, 2fr) repeat(2, minmax(0, 1fr)) auto; gap: 6px var(--sp-3); padding: var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
/* the user's check (2026-12-15): label, input and hint each share one row, so
   the inputs and the button line up although only "Aktion" has a hint */
.audit__filter > .ui-field { grid-row: span 3; grid-template-rows: subgrid; align-content: start; }
/* a set row is placed first: without the column the button would take the first one */
.audit__filter > .ui-btn { grid-row: 2; grid-column: -2; align-self: center; }
.audit__error { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.audit__state { margin: 0; color: var(--text-muted); }
.audit__table { overflow-x: auto; padding: var(--sp-1) var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
table { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
th { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; text-align: left; white-space: nowrap; }
td { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--border); vertical-align: top; }
tbody tr:last-child td { border-bottom: 0; }
.audit__action { overflow-wrap: anywhere; }
.audit__deleted { color: var(--text-muted); font-style: italic; }
.pager { display: flex; align-items: center; justify-content: center; gap: var(--sp-3); color: var(--text-2); font-size: var(--fs-sm); }
@media (max-width: 760px) {
  .audit__filter { grid-template-columns: minmax(0, 1fr); row-gap: var(--sp-3); }
  .audit__filter > .ui-field { grid-row: auto; grid-template-rows: none; }
  .audit__filter > .ui-btn { grid-row: auto; grid-column: auto; }
  thead { display: none; }
  table, tbody, tr, td { display: block; }
  tr { padding: var(--sp-2) 0; border-bottom: 1px solid var(--border); }
  tbody tr:last-child { border-bottom: 0; }
  td { display: flex; justify-content: space-between; gap: var(--sp-3); padding: var(--sp-1) 0; border: 0; text-align: right; }
  td::before { content: attr(data-label); color: var(--text-muted); font-size: var(--fs-xs); text-align: left; }
}
</style>
