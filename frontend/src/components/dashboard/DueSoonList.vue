<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTaskStore } from '@/stores/entities/taskStore';
import { intlLocale } from '@/i18n';
import UiPanel from '@/components/ui/UiPanel.vue';
import DueChip from '@/components/ui/DueChip.vue';

// #147 FE7 (frame 1-2): the next five open tasks by deadline, the overdue
// ones first, each with its date tile and due chip
const props = defineProps({ now: { type: Date, default: null } });

const { t, locale } = useI18n();
const taskStore = useTaskStore();
const LIMIT = 5;

const tasks = computed(() => taskStore.tasks ?? []);
const subtasksOf = (id) => tasks.value.filter((task) => task.parent_task_id === id);

const items = computed(() => tasks.value
  .filter((task) => task.deadline && task.status !== 'COMPLETED')
  .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
  .slice(0, LIMIT)
  .map((task) => {
    const date = new Date(task.deadline);
    const subtasks = subtasksOf(task.task_id);
    const parent = task.parent_task_id ? tasks.value.find((p) => p.task_id === task.parent_task_id) : null;
    return {
      task,
      weekday: date.toLocaleDateString(intlLocale(locale.value), { weekday: 'short' }).replace('.', ''),
      day: date.getDate(),
      sub: subtasks.length
        ? t('dashboard.subtasks', { done: subtasks.filter((s) => s.status === 'COMPLETED').length, total: subtasks.length })
        : parent?.title ?? '',
    };
  }));
</script>

<template>
  <UiPanel :title="t('dashboard.dueSoon')">
    <template #actions>
      <router-link :to="{ name: 'TaskList' }" class="panel-link">{{ t('dashboard.allTasks') }}</router-link>
    </template>
    <p v-if="items.length === 0" class="panel-empty">{{ t('dashboard.nothingDue') }}</p>
    <ul v-else class="due-list">
      <li v-for="item in items" :key="item.task.task_id">
        <router-link :to="{ name: 'TaskList', query: { task: item.task.task_id } }" class="due-item">
          <span class="due-item__date num"><span class="due-item__weekday">{{ item.weekday }}</span> <span class="due-item__day">{{ item.day }}</span></span>
          <span class="due-item__text">
            <span class="due-item__title">{{ item.task.title }}</span>
            <span v-if="item.sub" class="due-item__sub">{{ item.sub }}</span>
          </span>
          <DueChip :deadline="item.task.deadline" :now="props.now" class="due-item__chip" />
        </router-link>
      </li>
    </ul>
  </UiPanel>
</template>

<style scoped src="./dashboard-panel.css"></style>
<style scoped>
.due-list { margin: 0; padding: 0; list-style: none; }
.due-list li + li { border-top: 1px solid var(--border); }
.due-item { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: var(--sp-1) var(--sp-3); padding: var(--sp-3) var(--sp-1); color: var(--text); text-decoration: none; }
.due-item:hover { background: var(--bg-hover); color: var(--text); text-decoration: none; }
.due-item__date { display: grid; flex: none; place-items: center; width: 44px; height: 44px; border-radius: var(--r-control); background: var(--bg-subtle); line-height: 1.1; }
.due-item__weekday { color: var(--text-muted); font-size: 11px; font-weight: 600; text-transform: uppercase; }
.due-item__day { font-size: var(--fs-lg); font-weight: 650; }
.due-item__text { display: flex; flex-direction: column; min-width: 0; }
.due-item__title { font-weight: 500; overflow-wrap: anywhere; }
.due-item__sub { color: var(--text-muted); font-size: var(--fs-sm); }
.due-item__chip { justify-self: end; }
/* on phones the chip goes under the title */
@media (max-width: 600px) {
  .due-item { grid-template-columns: 44px minmax(0, 1fr); }
  .due-item__date { grid-row: span 2; align-self: start; }
  .due-item__chip { justify-self: start; }
}
</style>
