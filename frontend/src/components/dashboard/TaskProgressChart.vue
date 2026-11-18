<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useMetricsStore } from '@/stores/metricsStore';

// FA-31 (T83, 06_…:70): completion rate, average progress, overdue and total.
// M25: data through the store; #147 FE7: a row of four figures
const { t } = useI18n();
const metricsStore = useMetricsStore();
const progress = ref(null);
const failed = ref(false);

const metrics = computed(() => {
  const p = progress.value ?? {};
  return [
    { key: 'rate', value: `${p.completionRate ?? 0} %`, labelKey: 'dashboard.completionRate' },
    { key: 'avg', value: `${p.averageProgress ?? 0} %`, labelKey: 'dashboard.averageProgress' },
    { key: 'overdue', value: String(p.overtasks ?? 0), labelKey: 'dashboard.overdue', alert: (p.overtasks ?? 0) > 0 },
    { key: 'total', value: String(p.totalTasks ?? 0), labelKey: 'dashboard.total' },
  ];
});

onMounted(async () => {
  try {
    progress.value = await metricsStore.getMetric('task-progress');
  } catch (error) {
    console.error('Fehler beim Laden der Fortschrittsmetriken:', error);
    failed.value = true;
  }
});
</script>

<template>
  <p v-if="failed" class="metrics-error">{{ t('dashboard.metricsError') }}</p>
  <dl v-else class="metrics">
    <div v-for="metric in metrics" :key="metric.key" class="metric">
      <!-- dt before dd as HTML wants it; CSS shows the figure on top -->
      <dt class="metric__label">{{ t(metric.labelKey) }}</dt>
      <dd class="metric__value num" :class="{ 'is-alert': metric.alert }">{{ metric.value }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.metrics-error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); }
.metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--sp-4); margin: 0; }
.metric { display: flex; flex-direction: column-reverse; justify-content: flex-end; }
.metric__value { margin: 0; font-size: var(--fs-xl); font-weight: 650; }
.metric__value.is-alert { color: var(--st-overdue); }
.metric__label { color: var(--text-muted); font-size: var(--fs-xs); overflow-wrap: break-word; hyphens: auto; }
@media (max-width: 400px) { .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
