<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { SquareCheckBig, UsersRound, Building2, FolderOpen, NotebookPen, CalendarClock, GraduationCap } from '@lucide/vue';

// T83 (06_…:70): the four KPIs, each linking to its area. #147 FE7 (decision
// K1): teachers see the classes, admins the departments, students what is
// due today and their grades instead of classes and documents.
const props = defineProps({
  role: { type: String, default: null },
  counts: { type: Object, required: true },
});

const { t } = useI18n();
const tile = (key, icon, labelKey, routeName) => ({ key, icon, labelKey, to: { name: routeName } });
const OPEN = tile('openTasks', SquareCheckBig, 'dashboard.kpi.openTasks', 'TaskList');
const NOTES = tile('notes', NotebookPen, 'dashboard.kpi.notes', 'NoteLists');

const tiles = computed(() => {
  if (props.role === 'student') {
    return [OPEN, tile('dueToday', CalendarClock, 'dashboard.kpi.dueToday', 'TaskList'),
      tile('grades', GraduationCap, 'dashboard.kpi.grades', 'Grades'), NOTES];
  }
  const admin = props.role === 'admin' || props.role === 'superuser';
  return [OPEN,
    admin ? tile('departments', Building2, 'dashboard.kpi.departments', 'DepartmentList') : tile('classes', UsersRound, 'dashboard.kpi.classes', 'ClassList'),
    tile('ownDocuments', FolderOpen, 'dashboard.kpi.documents', 'DocumentList'), NOTES];
});

const valueOf = (key) => (props.counts[key] ?? null) === null ? '–' : String(props.counts[key]);
</script>

<template>
  <ul class="kpis">
    <li v-for="item in tiles" :key="item.key">
      <router-link :to="item.to" class="kpi">
        <span class="kpi__icon"><component :is="item.icon" aria-hidden="true" /></span>
        <span class="kpi__text">
          <span class="kpi__value num">{{ valueOf(item.key) }}</span>
          <span class="kpi__label">{{ t(item.labelKey) }}</span>
        </span>
      </router-link>
    </li>
  </ul>
</template>

<style scoped>
.kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--r-card);
  list-style: none;
}
.kpis li + li { border-left: 1px solid var(--border); }
.kpi {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  height: 100%;
  padding: var(--sp-4) var(--sp-5);
  color: var(--text);
  text-decoration: none;
  transition: background-color var(--dur-fast) var(--ease-out);
}
.kpi:hover { background: var(--bg-hover); color: var(--text); text-decoration: none; }
.kpi:focus-visible { outline-offset: -2px; }
.kpi__icon { display: grid; flex: none; place-items: center; width: 40px; height: 40px; border-radius: var(--r-control); background: var(--primary-subtle); color: var(--primary-text); }
.kpi__icon svg { width: 20px; height: 20px; stroke-width: 1.75; }
.kpi__text { display: flex; flex-direction: column; min-width: 0; }
.kpi__value { font-size: var(--fs-2xl); font-weight: 650; line-height: 1.1; }
.kpi__label { color: var(--text-muted); font-size: var(--fs-sm); }
@media (max-width: 900px) {
  .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kpis li + li { border-left: 0; }
  .kpis li:nth-child(even) { border-left: 1px solid var(--border); }
  .kpis li:nth-child(n + 3) { border-top: 1px solid var(--border); }
  .kpi { padding: var(--sp-3) var(--sp-4); }
}
</style>
