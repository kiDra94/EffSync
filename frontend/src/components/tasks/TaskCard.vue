<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { CalendarClock, CircleCheck, GripVertical, Lock, MessageSquare, Paperclip } from '@lucide/vue';
import { formatDue } from '@/utils/dueLabel';
import { canViewStructure, isLocked, isPrivate, subtaskSummary } from '@/utils/tasks';
import { useTaskActions } from '@/composables/useTaskActions';
import PriorityFlag from '@/components/ui/PriorityFlag.vue';
import DueChip from '@/components/ui/DueChip.vue';
import UiProgress from '@/components/ui/UiProgress.vue';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import UiMenu from '@/components/ui/UiMenu.vue';
import RuleVisualizer from './RuleVisualizer.vue';

// #147 FE8 (frame 3-2): a card on the board. P2 (08_…:281, F9): the deadline
// larger in its own line and its urgency as a colored chip. The menu is the
// keyboard path of drag and drop and holds the actions of the role.
const props = defineProps({
  task: { type: Object, required: true },
  // all tasks, for the subtasks
  tasks: { type: Array, default: () => [] },
  userId: { type: [Number, String], default: null },
  role: { type: String, default: null },
  // user id -> name, for the members' avatars
  people: { type: Object, default: () => ({}) },
  now: { type: Date, default: null },
  dragging: { type: Boolean, default: false },
  draggable: { type: Boolean, default: false },
});
const emit = defineEmits(['open', 'move', 'action']);

const { t, locale } = useI18n();
const actions = useTaskActions(props, emit);

const done = computed(() => props.task.status === 'COMPLETED');
const subtasks = computed(() => subtaskSummary(props.task, props.tasks));
const tags = computed(() => (props.task.task_tags ?? []).map((entry) => entry.tags?.name).filter(Boolean));
const members = computed(() => {
  const ids = [...new Set([props.task.assigned_to, ...(props.task.task_members ?? []).map((m) => m.user_id)].filter((id) => id != null))];
  return ids.map((id) => ({ id, name: props.people[id] ?? `#${id}` }));
});
// Q8: the project's subtasks inside its card, until the detail panel (FE9)
const showSubtasks = ref(false);
const subtaskList = computed(() => props.tasks.filter((t) => t.parent_task_id === props.task.task_id));
const rule = computed(() => {
  const value = props.task.completion_rule;
  if (!value) return null;
  try { return typeof value === 'string' ? JSON.parse(value) : value; } catch { return null; }
});
// T100 (M16): a subtask is ticked only at 100 %; a ticked one can be unticked
const canTick = (sub) => sub.status === 'COMPLETED' || (sub.progress ?? 0) >= 100;
// the box shows the data: a refused move leaves it as it was (FE8 review)
function tick(event, sub) {
  const wanted = event.target.checked;
  event.target.checked = sub.status === 'COMPLETED';
  emit('move', sub, wanted ? 'COMPLETED' : 'TODO');
}
const showStructure = computed(() => canViewStructure(props.task, props.userId, props.role));
const comments = computed(() => props.task._count?.comments ?? 0);
const files = computed(() => props.task._count?.task_documents ?? 0);
</script>

<template>
  <article class="tcard ds" :class="{ 'is-done': done, 'is-dragging': dragging }" :data-task-id="task.task_id">
    <div class="tcard__top">
      <PriorityFlag v-if="task.priority_id" :priority="task.priority_id" />
      <span v-if="isPrivate(task, userId)" class="tcard__badge tcard__private"><Lock aria-hidden="true" />{{ t('board.private') }}</span>
      <span v-if="isLocked(task)" class="tcard__badge tcard__locked"><Lock aria-hidden="true" />{{ t('board.locked') }}</span>
      <!-- touch screens drag by this handle; a finger elsewhere scrolls the page -->
      <span v-if="draggable" class="tcard__grip" aria-hidden="true"><GripVertical /></span>
      <UiMenu class="tcard__menu" :label="t('board.menu', { title: task.title })" :items="actions.items.value" @select="actions.select" />
    </div>
    <h3 class="tcard__title">
      <button type="button" class="tcard__open" @click="emit('open', task)">{{ task.title }}</button>
    </h3>
    <p class="tcard__due num" :class="{ 'tcard__due--strong': !done }">
      <component :is="done ? CircleCheck : CalendarClock" aria-hidden="true" />{{ formatDue(task.deadline, locale) }}
    </p>
    <DueChip v-if="!done" :deadline="task.deadline" :now="now" class="tcard__chip" />
    <div v-if="subtasks" class="tcard__subtasks">
      <button v-if="showStructure" type="button" class="tcard__subtasks-toggle num" :aria-expanded="String(showSubtasks)"
        :aria-controls="`subtasks-${task.task_id}`" @click="showSubtasks = !showSubtasks">
        <span>{{ t('dashboard.subtasks', subtasks) }}</span><span>{{ task.progress ?? 0 }} %</span>
      </button>
      <div v-else class="tcard__subtasks-row num">
        <span>{{ t('dashboard.subtasks', subtasks) }}</span><span>{{ task.progress ?? 0 }} %</span>
      </div>
      <UiProgress :value="task.progress ?? 0" :label="t('dashboard.progressOf', { title: task.title })" />
      <div v-if="showSubtasks" :id="`subtasks-${task.task_id}`" class="tcard__subtask-box">
        <RuleVisualizer v-if="rule" :rule="rule" :tasks="tasks" />
        <ul class="tcard__subtask-list">
          <li v-for="sub in subtaskList" :key="sub.task_id">
            <label class="tcard__subtask">
              <input type="checkbox" :checked="sub.status === 'COMPLETED'" :disabled="!canTick(sub)"
                :title="canTick(sub) ? undefined : t('board.needs100')"
                @change="tick($event, sub)" />{{ sub.title }}
            </label>
          </li>
        </ul>
      </div>
    </div>
    <ul v-if="tags.length" class="tcard__tags">
      <li v-for="tag in tags" :key="tag" class="tcard__tag">{{ tag }}</li>
    </ul>
    <div v-if="comments || files || members.length" class="tcard__foot">
      <span v-if="comments" class="tcard__count num" data-test="comments" :title="t('board.comments', comments)">
        <MessageSquare aria-hidden="true" /><span class="visually-hidden">{{ t('board.comments', comments) }}</span><span aria-hidden="true">{{ comments }}</span>
      </span>
      <span v-if="files" class="tcard__count num" data-test="files" :title="t('board.files', files)">
        <Paperclip aria-hidden="true" /><span class="visually-hidden">{{ t('board.files', files) }}</span><span aria-hidden="true">{{ files }}</span>
      </span>
      <span class="tcard__people">
        <UiAvatar v-for="member in members.slice(0, 4)" :key="member.id" :name="member.name" size="sm" />
      </span>
    </div>
  </article>
</template>

<style scoped>
.tcard {
  position: relative;
  display: grid;
  gap: var(--sp-2);
  padding: var(--sp-3) var(--sp-4) var(--sp-4);
  border: 1px solid var(--border);
  border-radius: var(--r-card);
  background: var(--bg-sheet);
  box-shadow: var(--shadow-1);
  touch-action: manipulation;
  transition: box-shadow var(--dur) var(--ease-out);
}
.tcard:hover { box-shadow: var(--shadow-2); }
.tcard.is-dragging { z-index: 30; box-shadow: var(--shadow-3); opacity: 0.92; pointer-events: none; cursor: grabbing; }
.tcard.is-done .tcard__title, .tcard.is-done .tcard__due { color: var(--text-muted); }
.tcard__top { display: flex; align-items: center; gap: var(--sp-2); min-height: 28px; }
.tcard__badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; border-radius: var(--r-chip); background: var(--bg-subtle); color: var(--text-2); font-size: var(--fs-xs); font-weight: 600; }
.tcard__badge svg { width: 12px; height: 12px; }
.tcard__menu { margin-left: auto; }
.tcard__grip { position: relative; z-index: 1; display: none; place-items: center; width: 32px; height: 32px; margin-left: auto; color: var(--text-muted); touch-action: none; user-select: none; -webkit-touch-callout: none; }
.tcard__grip + .tcard__menu { margin-left: 0; }
.tcard__grip svg { width: 18px; height: 18px; }
@media (pointer: coarse) { .tcard__grip { display: grid; } }
.tcard__title { margin: 0; font-size: var(--fs-md); font-weight: 600; line-height: var(--lh-tight); }
.tcard__open { padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; overflow-wrap: anywhere; }
/* the whole card opens the task; the menu stays above it */
.tcard__open::after { content: ""; position: absolute; inset: 0; border-radius: var(--r-card); }
.tcard__open:focus-visible { outline: none; }
.tcard__open:focus-visible::after { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.tcard__menu, .tcard__foot { position: relative; z-index: 1; }
.tcard__due { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--text-2); font-size: var(--fs-sm); }
/* P2: the deadline at 13 px semibold */
.tcard__due--strong { color: var(--text); font-size: 13px; font-weight: 600; }
.tcard__due svg { width: 16px; height: 16px; stroke-width: 1.75; }
.tcard__chip { justify-self: start; }
.tcard__subtasks { display: grid; gap: 6px; }
.tcard__subtasks-toggle { position: relative; z-index: 1; display: flex; justify-content: space-between; padding: 0; border: 0; background: none; color: var(--text-muted); font: var(--fs-xs) var(--font); cursor: pointer; }
.tcard__subtasks-toggle:hover { color: var(--text-2); }
.tcard__subtasks-row { display: flex; justify-content: space-between; color: var(--text-muted); font-size: var(--fs-xs); }
.tcard__subtask-box { position: relative; z-index: 1; display: grid; gap: var(--sp-2); padding-top: var(--sp-1); }
.tcard__subtask-list { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.tcard__subtask { display: flex; align-items: center; gap: var(--sp-2); min-height: 32px; color: var(--text-2); font-size: var(--fs-sm); cursor: pointer; }
.tcard__subtask input { width: 16px; height: 16px; accent-color: var(--primary); }
.tcard__tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.tcard__tag { padding: 2px 8px; border-radius: var(--r-chip); background: var(--bg-subtle); color: var(--text-2); font-size: var(--fs-xs); font-weight: 500; }
.tcard__foot { display: flex; align-items: center; gap: var(--sp-3); color: var(--text-muted); font-size: var(--fs-xs); }
.tcard__count { display: inline-flex; align-items: center; gap: 4px; }
.tcard__count svg { width: 14px; height: 14px; stroke-width: 1.75; }
.tcard__people { display: flex; margin-left: auto; }
.tcard__people > * + * { margin-left: -6px; box-shadow: 0 0 0 2px var(--bg-sheet); }
</style>
