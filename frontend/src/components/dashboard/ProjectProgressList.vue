<script setup>
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useMetricsStore } from '@/stores/metricsStore';
import { intlLocale } from '@/i18n';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiProgress from '@/components/ui/UiProgress.vue';

// FA-30 and FA-34 (T41, T39, decision Q2): the active projects (top-level
// tasks that aren't completed), each with the progress of its subtasks.
// M25 (decision Q19): data through the store; #147 FE7: the new design
const { t, locale } = useI18n();
const metricsStore = useMetricsStore();
const projects = ref([]);
const loading = ref(true);
const failed = ref(false);

const meta = (project) => [
  t('dashboard.subtaskCount', project.subtask_count ?? 0),
  project.deadline ? t('dashboard.dueOn', { date: new Date(project.deadline).toLocaleDateString(intlLocale(locale.value), { day: '2-digit', month: '2-digit' }) }) : null,
].filter(Boolean).join(' · ');

onMounted(async () => {
  try {
    projects.value = await metricsStore.getMetric('projects');
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <UiPanel :title="t('dashboard.projects')">
    <template #actions>
      <router-link :to="{ name: 'TaskList' }" class="panel-link">{{ t('dashboard.openBoard') }}</router-link>
    </template>
    <div v-if="loading" class="panel-loading" aria-hidden="true"></div>
    <p v-else-if="failed" class="panel-error">{{ t('dashboard.projectsError') }}</p>
    <p v-else-if="projects.length === 0" class="panel-empty">{{ t('dashboard.noProjects') }}</p>
    <ul v-else class="projects">
      <li v-for="project in projects" :key="project.task_id" class="project">
        <div class="project__head">
          <span class="project__title">{{ project.title }}</span>
          <span class="project__meta num">{{ meta(project) }}</span>
        </div>
        <UiProgress :value="project.progress ?? 0" :label="t('dashboard.progressOf', { title: project.title })" />
      </li>
    </ul>
  </UiPanel>
</template>

<style scoped src="./dashboard-panel.css"></style>
<style scoped>
.projects { display: grid; margin: 0; padding: 0; list-style: none; }
.project { display: grid; gap: var(--sp-2); padding: var(--sp-3) 0; }
.project + .project { border-top: 1px solid var(--border); }
.project__head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--sp-1) var(--sp-3); }
.project__title { font-weight: 600; overflow-wrap: anywhere; }
.project__meta { color: var(--text-muted); font-size: var(--fs-sm); }
</style>
