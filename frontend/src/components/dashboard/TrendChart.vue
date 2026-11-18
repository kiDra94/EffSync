<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { Line } from 'vue-chartjs';
import { CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { useMetricsStore } from '@/stores/metricsStore';
import { useTokenColors } from '@/composables/useTokenColors';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiSegmented from '@/components/ui/UiSegmented.vue';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

// FA-33 (T37, decision A4): created and completed tasks per week or month.
// #147 FE7: colors from the tokens (T131), switched with the theme
const { t } = useI18n();
const metricsStore = useMetricsStore();
const colors = useTokenColors(['--primary', '--st-done', '--border', '--text-muted']);
const period = ref('week');
const trends = ref(null);
const loading = ref(true);
const failed = ref(false);

const periods = computed(() => [
  { value: 'week', label: t('dashboard.weekly') },
  { value: 'month', label: t('dashboard.monthly') },
]);

const chartData = computed(() => trends.value && {
  labels: trends.value.labels,
  datasets: [
    { label: t('dashboard.created'), data: trends.value.created, borderColor: colors.value['--primary'], backgroundColor: colors.value['--primary'], tension: 0.3, pointRadius: 2 },
    { label: t('dashboard.completed'), data: trends.value.completed, borderColor: colors.value['--st-done'], backgroundColor: colors.value['--st-done'], borderDash: [5, 4], tension: 0.3, pointRadius: 2 },
  ],
});

const chartOptions = computed(() => {
  const text = colors.value['--text-muted'];
  const grid = colors.value['--border'];
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: text }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { precision: 0, color: text, maxTicksLimit: 4 }, grid: { color: grid }, border: { display: false } },
    },
  };
});

// only the newest request may fill the chart (review M24)
let latest = 0;
async function load() {
  const request = ++latest;
  loading.value = true;
  failed.value = false;
  try {
    const answer = await metricsStore.getMetric('trends', { period: period.value });
    if (request === latest) trends.value = answer;
  } catch {
    if (request === latest) failed.value = true;
  } finally {
    if (request === latest) loading.value = false;
  }
}

watch(period, load);
onMounted(load);
</script>

<template>
  <UiPanel :title="t('dashboard.trends')">
    <template #actions>
      <UiSegmented v-model="period" :options="periods" :label="t('dashboard.period')" />
    </template>
    <div v-if="loading && !chartData" class="panel-loading" aria-hidden="true"></div>
    <p v-else-if="failed" class="panel-error">{{ t('dashboard.trendsError') }}</p>
    <template v-else-if="chartData">
      <div class="trend__chart">
        <!-- vue-chartjs gives the canvas role="img"; aria-label names it -->
        <Line :data="chartData" :options="chartOptions" :aria-label="t('dashboard.trendsChart')" />
      </div>
      <ul class="trend__legend">
        <li><span class="swatch swatch--created" aria-hidden="true"></span>{{ t('dashboard.created') }}</li>
        <li><span class="swatch swatch--done" aria-hidden="true"></span>{{ t('dashboard.completed') }}</li>
      </ul>
    </template>
  </UiPanel>
</template>

<style scoped src="./dashboard-panel.css"></style>
<style scoped>
.trend__chart { position: relative; height: 220px; }
.trend__legend { display: flex; gap: var(--sp-5); margin: var(--sp-3) 0 0; padding: 0; color: var(--text-2); font-size: var(--fs-sm); list-style: none; }
.trend__legend li { display: inline-flex; align-items: center; gap: var(--sp-2); }
.swatch { width: 10px; height: 10px; border-radius: 2px; }
.swatch--created { background: var(--primary); }
.swatch--done { background: var(--st-done); }
</style>
