<script setup>
import { computed, ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useNoteStore } from '@/stores/entities/noteStore';
import { useTaskStore } from '@/stores/entities/taskStore';
import { useMetricsStore } from '@/stores/metricsStore';
import { useNow } from '@/composables/useNow';
import DashboardGreeting from '@/components/dashboard/DashboardGreeting.vue';
import KpiStrip from '@/components/dashboard/KpiStrip.vue';
import DueSoonList from '@/components/dashboard/DueSoonList.vue';
import ProjectProgressList from '@/components/dashboard/ProjectProgressList.vue';
import TrendChart from '@/components/dashboard/TrendChart.vue';
import TodayLessons from '@/components/dashboard/TodayLessons.vue';
import StatusDistributionChart from '@/components/dashboard/StatusDistributionChart.vue';
import TopMembersList from '@/components/dashboard/TopMembersList.vue';
import QuickNote from '@/components/dashboard/QuickNote.vue';

// FA-30 to FA-35, UC-03, UC-22, T83 (06_…:70); #147 FE7 (frames 1-2, 4-2,
// 14-2, 16-2): greeting with P1, the KPI strip, then two columns
const authStore = useAuthStore();
const noteStore = useNoteStore();
const taskStore = useTaskStore();
// M25 (decision Q19): the counts come from the store, not api/
const metricsStore = useMetricsStore();
const counts = ref({});

// the shared minute clock: an open dashboard counts "Heute fällig" anew after midnight
const clock = useNow();
const isToday = (value) => value && new Date(value).toDateString() === clock.value.toDateString();
const openTasks = computed(() => (taskStore.tasks ?? []).filter((task) => task.status !== 'COMPLETED'));

const stripCounts = computed(() => ({
  ...counts.value,
  // without the metric, the loaded tasks give the open ones
  openTasks: counts.value.openTasks ?? openTasks.value.length,
  dueToday: openTasks.value.filter((task) => isToday(task.deadline)).length,
  notes: noteStore.notes?.length ?? 0,
}));

onMounted(async () => {
  const [loaded] = await Promise.all([
    metricsStore.loadDashboardCounts({ userId: authStore.userId, role: authStore.userRole }),
    noteStore.getNotes().catch(() => {}),
    taskStore.getTasks().catch(() => {}),
  ]);
  counts.value = loaded;
});
</script>

<template>
  <div class="dashboard">
    <DashboardGreeting :to-grade="counts.toGrade ?? null" />
    <KpiStrip :role="authStore.userRole" :counts="stripCounts" />
    <div class="dashboard__grid">
      <div class="dashboard__main">
        <DueSoonList />
        <ProjectProgressList />
        <TrendChart />
      </div>
      <div class="dashboard__side">
        <!-- first in the column (the user's check, 2026-12-15); the store adds
             the note to its list, so the Notizen tile and the list count it -->
        <QuickNote />
        <TodayLessons />
        <StatusDistributionChart />
        <TopMembersList />
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard { display: grid; gap: var(--sp-5); color: var(--text); }
.dashboard__grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: var(--sp-5); align-items: start; }
.dashboard__main, .dashboard__side { display: grid; gap: var(--sp-5); min-width: 0; }
.dashboard > *, .dashboard__main > *, .dashboard__side > * { min-width: 0; }
@media (max-width: 1100px) {
  .dashboard__grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 600px) {
  .dashboard, .dashboard__grid, .dashboard__main, .dashboard__side { gap: var(--sp-4); }
}
</style>
