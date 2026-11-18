<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import TaskListRow from './TaskListRow.vue';

// #147 FE8 (decision Q7): the compact list view; projects with their
// subtasks inside (Q8), as on the board
const props = defineProps({
  tasks: { type: Array, required: true },
  allTasks: { type: Array, default: () => [] },
  userId: { type: [Number, String], default: null },
  role: { type: String, default: null },
  now: { type: Date, default: null },
});
const emit = defineEmits(['open', 'move', 'action']);
const { t } = useI18n();
// each project followed by its matching subtasks (indented); a subtask whose
// project is filtered out stands on its own (FE8 review)
const rows = computed(() => {
  const shown = new Set(props.tasks.map((task) => task.task_id));
  const tops = props.tasks.filter((task) => task.parent_task_id == null || !shown.has(task.parent_task_id));
  return tops.flatMap((task) => [
    { task, sub: task.parent_task_id != null },
    ...props.tasks.filter((child) => child.parent_task_id === task.task_id).map((child) => ({ task: child, sub: true })),
  ]);
});
</script>

<template>
  <ul v-if="rows.length" class="task-rows">
    <TaskListRow v-for="row in rows" :key="row.task.task_id" :task="row.task" :sub="row.sub" :tasks="allTasks" :role="role" :user-id="userId" :now="now"
      @open="emit('open', $event)" @move="(task, status) => emit('move', task, status)"
      @action="(id, task) => emit('action', id, task)" />
  </ul>
  <p v-else class="task-rows__empty">{{ t('board.noMatch') }}</p>
</template>

<style scoped>
.task-rows { margin: 0; padding: 0; overflow: hidden; border: 1px solid var(--border); border-radius: var(--r-card); list-style: none; }
.task-rows__empty { margin: 0; padding: var(--sp-8) var(--sp-4); color: var(--text-muted); text-align: center; }
</style>
