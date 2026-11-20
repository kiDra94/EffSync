<script setup>
import { useI18n } from 'vue-i18n';
import { formatDue } from '@/utils/dueLabel';
import { useTaskActions } from '@/composables/useTaskActions';
import StatusChip from '@/components/ui/StatusChip.vue';
import PriorityFlag from '@/components/ui/PriorityFlag.vue';
import DueChip from '@/components/ui/DueChip.vue';
import UiMenu from '@/components/ui/UiMenu.vue';

// #147 FE8: one row of the list view, with the board's menu
const props = defineProps({
  task: { type: Object, required: true },
  tasks: { type: Array, default: () => [] },
  role: { type: String, default: null },
  userId: { type: [Number, String], default: null },
  now: { type: Date, default: null },
  // a subtask, indented under its project
  sub: { type: Boolean, default: false },
});
const emit = defineEmits(['open', 'move', 'action']);
const { t, locale } = useI18n();
const actions = useTaskActions(props, emit);
</script>

<template>
  <li class="trow" :class="{ 'is-done': task.status === 'COMPLETED', 'trow--sub': sub }">
    <StatusChip :status="task.status" class="trow__status" />
    <button type="button" class="trow__open" @click="emit('open', task)">
      <span class="trow__title">{{ task.title }}</span>
    </button>
    <PriorityFlag v-if="task.priority_id" :priority="task.priority_id" class="trow__prio" />
    <span class="trow__due num">{{ formatDue(task.deadline, locale) }}</span>
    <DueChip v-if="task.status !== 'COMPLETED'" :deadline="task.deadline" :now="now" class="trow__chip" />
    <UiMenu class="trow__menu" :label="t('board.menu', { title: task.title })" :items="actions.items.value" @select="actions.select" />
  </li>
</template>

<style scoped>
.trow {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr) 90px 150px 170px 36px;
  align-items: center;
  gap: var(--sp-3);
  min-height: 52px;
  padding: var(--sp-2) var(--sp-3) var(--sp-2) var(--sp-4);
  background: var(--bg-sheet);
}
.trow + .trow { border-top: 1px solid var(--border); }
.trow--sub { padding-left: var(--sp-8); background: var(--bg-subtle); }
.trow--sub .trow__open { font-weight: 500; }
.trow:hover { background: var(--bg-hover); }
.trow__status { justify-self: start; }
.trow__open { min-width: 0; min-height: 24px; padding: 0; border: 0; background: none; color: var(--text); font: 600 var(--fs-md) var(--font); text-align: left; cursor: pointer; }
.trow__title { overflow-wrap: anywhere; }
.trow.is-done .trow__title { color: var(--text-muted); text-decoration: line-through; }
.trow__due { color: var(--text-2); font-size: var(--fs-sm); }
.trow__chip { justify-self: start; }
/* fixed columns: a row without priority or chip keeps the others in place */
.trow__status { grid-column: 1; }
.trow__open { grid-column: 2; }
.trow__prio { grid-column: 3; }
.trow__due { grid-column: 4; }
.trow__chip { grid-column: 5; }
.trow__menu { grid-column: 6; }
/* phones: the title on top, status, priority and chip wrapping below it */
@media (max-width: 900px) {
  .trow { position: relative; display: flex; flex-wrap: wrap; gap: 6px var(--sp-2); padding: var(--sp-3) 48px var(--sp-3) var(--sp-3); }
  .trow__open { flex: 1 1 100%; order: -1; }
  .trow__menu { position: absolute; top: var(--sp-2); right: var(--sp-2); }
  .trow__due { display: none; }
}
</style>
