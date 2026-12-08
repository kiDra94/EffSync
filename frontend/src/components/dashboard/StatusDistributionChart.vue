<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Doughnut } from 'vue-chartjs';
import { ArcElement, Chart as ChartJS, Tooltip } from 'chart.js';
import { useMetricsStore } from '@/stores/metricsStore';
import { useTokenColors } from '@/composables/useTokenColors';
import { STATUSES } from '@/config/taskStatus';
import UiPanel from '@/components/ui/UiPanel.vue';
import TaskProgressChart from './TaskProgressChart.vue';

ChartJS.register(ArcElement, Tooltip);

// FA-32 (T38): tasks per status as a donut with its legend; the overdue ones
// separately, as the backend counts them. #147 FE7: token colors (T131),
// the board's order and names, the four metrics of FA-31 below (T83)
const { t } = useI18n();
const router = useRouter();
const metricsStore = useMetricsStore();
// the order of the backend's answer (ReportingService.getStatusDistribution)
const ANSWER_ORDER = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'ON_HOLD', 'OVERDUE'];
const SEGMENTS = [
  ...STATUSES.map((status) => ({ id: status.id, labelKey: status.labelKey, token: `--st-${status.tone}` })),
  { id: 'OVERDUE', labelKey: 'dashboard.overdue', token: '--st-overdue' },
];
const colors = useTokenColors([...SEGMENTS.map((s) => s.token), '--bg-sheet']);
const answer = ref(null);
const loading = ref(true);
const failed = ref(false);

const segments = computed(() => SEGMENTS.map((segment) => ({
  ...segment,
  count: answer.value?.data?.[ANSWER_ORDER.indexOf(segment.id)] ?? 0,
})));
const total = computed(() => answer.value?.total ?? segments.value.reduce((sum, s) => sum + s.count, 0));

const chartData = computed(() => ({
  labels: segments.value.map((s) => t(s.labelKey)),
  datasets: [{
    data: segments.value.map((s) => s.count),
    backgroundColor: segments.value.map((s) => colors.value[s.token]),
    borderColor: colors.value['--bg-sheet'],
    borderWidth: 2,
  }],
}));
const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  cutout: '68%',
  plugins: { legend: { display: false } },
  onClick: (_event, elements) => { if (elements.length) openStatus(segments.value[elements[0].index].id); },
};

// no task has the status OVERDUE: the list filters those by deadline (T57)
function openStatus(id) {
  router.push({ name: 'TaskList', query: id === 'OVERDUE' ? { due: 'overdue' } : { status: id } });
}

onMounted(async () => {
  try {
    answer.value = await metricsStore.getMetric('status-distribution');
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <UiPanel :title="t('dashboard.statusTitle')">
    <div v-if="loading" class="panel-loading" aria-hidden="true"></div>
    <p v-else-if="failed" class="panel-error">{{ t('dashboard.statusError') }}</p>
    <div v-else class="status">
      <div class="donut">
        <Doughnut :data="chartData" :options="chartOptions" :aria-label="t('dashboard.statusChart', { n: total })" />
        <span class="donut__total" aria-hidden="true"><b class="num">{{ total }}</b>{{ t('dashboard.tasksLabel') }}</span>
      </div>
      <ul class="legend">
        <li v-for="segment in segments" :key="segment.id">
          <button type="button" class="legend__item" @click="openStatus(segment.id)">
            <span class="legend__swatch" :style="{ background: `var(${segment.token})` }" aria-hidden="true"></span>
            <span class="legend__label">{{ t(segment.labelKey) }}</span>
            <span class="legend__count num">{{ segment.count }}</span>
          </button>
        </li>
      </ul>
      <!-- the backend counts an overdue task only there, the list under its status too -->
      <p class="legend__note">{{ t('dashboard.overdueNote') }}</p>
    </div>
    <TaskProgressChart class="status__metrics" />
  </UiPanel>
</template>

<style scoped src="./dashboard-panel.css"></style>
<style scoped>
.status { display: grid; grid-template-columns: 140px 1fr; gap: var(--sp-5); align-items: center; }
.donut { position: relative; width: 140px; }
.donut__total { position: absolute; inset: 0; display: grid; place-content: center; color: var(--text-muted); font-size: var(--fs-xs); text-align: center; pointer-events: none; }
.donut__total b { color: var(--text); font-size: var(--fs-2xl); font-weight: 650; line-height: 1.1; }
.legend { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.legend__item { display: flex; align-items: center; gap: var(--sp-2); width: 100%; padding: 4px var(--sp-2); border: 0; border-radius: var(--r-chip); background: none; color: var(--text-2); font: var(--fs-sm) var(--font); text-align: left; cursor: pointer; }
.legend__item:hover { background: var(--bg-hover); }
.legend__swatch { flex: none; width: 10px; height: 10px; border-radius: 2px; }
.legend__label { flex: 1; }
.legend__count { color: var(--text); font-weight: 600; }
.legend__note { grid-column: 1 / -1; margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
.status__metrics { margin-top: var(--sp-4); padding-top: var(--sp-4); border-top: 1px solid var(--border); }
@media (max-width: 400px) {
  .status { grid-template-columns: 1fr; justify-items: center; }
  .legend { width: 100%; }
}
</style>
