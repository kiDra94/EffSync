<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTaskStore } from '@/stores/entities/taskStore';
import { useBoardDragDrop } from '@/composables/useBoardDragDrop';
import { STATUSES } from '@/config/taskStatus';
import { isLocked, taskRights } from '@/utils/tasks';
import { serverMessage } from '@/utils/serverMessage';
import TaskColumn from './TaskColumn.vue';
import TaskCard from './TaskCard.vue';

// #147 FE8 (frames 3-2, 22-2; decisions Q7, Q8, R1, R2): five status columns
// of the top-level tasks; a card moves by drag and drop or its status menu.
// T100 (M16): Erledigt only at 100 %; a locked task doesn't move.
const props = defineProps({
  // the filtered tasks; subtasks among them are shown inside their project
  tasks: { type: Array, required: true },
  userId: { type: [Number, String], default: null },
  role: { type: String, default: null },
  people: { type: Object, default: () => ({}) },
});
const emit = defineEmits(['open', 'action', 'add']);

const { t } = useI18n();
const taskStore = useTaskStore();
const scroller = ref(null);
const message = ref(null);
const visible = ref(STATUSES[0].id);

// a card per project (Q8); a subtask that matches while its project is
// filtered out becomes a card of its own (FE8 review)
const shownIds = computed(() => new Set(props.tasks.map((task) => task.task_id)));
const cards = computed(() => props.tasks.filter((task) => task.parent_task_id == null || !shownIds.value.has(task.parent_task_id)));
const columns = computed(() => STATUSES.map((status) => ({
  status,
  tasks: cards.value.filter((task) => task.status === status.id),
})));

// #174 SR5: a card moves when its user may change the status (not locked)
const canMove = (task) => taskRights(task, props.userId, props.role, taskStore.tasks).status;

const dnd = useBoardDragDrop({
  scroller,
  // on phones the columns stack and the shell's content scrolls, not the board
  pageScroller: () => scrollParent(scroller.value),
  onMove: (task, status) => move(task, status),
  canDrag: (task) => canMove(task),
});

function startDrag(event, task) {
  // the menu has its own clicks
  if (event.target.closest?.('.tcard__menu')) return;
  dnd.onPointerDown(event, task, { handle: Boolean(event.target.closest?.('.tcard__grip')) });
}

function scrollParent(element) {
  for (let el = element?.parentElement; el; el = el.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) return el;
  }
  return document.scrollingElement;
}

async function move(task, status) {
  message.value = null;
  if (status === 'COMPLETED' && (task.progress ?? 0) < 100) {
    message.value = { tone: 'alert', text: t('board.needs100') };
    return;
  }
  if (isLocked(task)) {
    message.value = { tone: 'alert', text: t('board.lockedMove') };
    return;
  }
  try {
    // the store shows the move at once and puts the card back when refused
    await taskStore.changeStatus(task.task_id, status);
    const label = t(STATUSES.find((s) => s.id === status).labelKey);
    message.value = { tone: 'status', text: t('board.moved', { title: task.title, status: label }) };
  } catch (error) {
    message.value = { tone: 'alert', text: serverMessage(error) ?? t('board.moveFailed') };
  }
}

function jumpTo(id) {
  document.getElementById(`column-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// R1: on phones the chip of the column in view is highlighted
let observer = null;
onMounted(() => {
  if (typeof IntersectionObserver !== 'function') return;
  observer = new IntersectionObserver((entries) => {
    const shown = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (shown) visible.value = shown.target.dataset.status;
  }, { rootMargin: '-40% 0px -55% 0px' });
  scroller.value?.querySelectorAll('[data-status]').forEach((el) => observer.observe(el));
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="board">
    <nav class="board__jump" :aria-label="t('board.jump')">
      <button v-for="column in columns" :key="column.status.id" type="button" class="board__chip"
        :class="{ 'is-on': visible === column.status.id }" @click="jumpTo(column.status.id)">
        {{ t(column.status.labelKey) }} <span class="num">{{ column.tasks.length }}</span>
      </button>
    </nav>
    <p v-if="message" :role="message.tone" class="board__message" :class="`board__message--${message.tone}`">{{ message.text }}</p>
    <div ref="scroller" class="board__columns">
      <TaskColumn v-for="column in columns" :key="column.status.id" :status="column.status" :count="column.tasks.length"
        :over="dnd.over.value === column.status.id && dnd.dragging.value?.status !== column.status.id"
        :add-link="column.status.id === 'TODO'" @add="emit('add', $event)">
        <TaskCard v-for="task in column.tasks" :key="task.task_id" :task="task" :tasks="taskStore.tasks"
          :user-id="userId" :role="role" :people="people" :dragging="dnd.dragging.value?.task_id === task.task_id"
          :data-draggable="String(canMove(task))" :draggable="canMove(task)"
          :style="dnd.dragging.value?.task_id === task.task_id ? { transform: `translate(${dnd.offset.value.x}px, ${dnd.offset.value.y}px)` } : null"
          @pointerdown="startDrag($event, task)" @open="emit('open', $event)" @move="move"
          @action="(id, target) => emit('action', id, target)" />
      </TaskColumn>
    </div>
  </div>
</template>

<style scoped>
.board { display: grid; gap: var(--sp-3); min-width: 0; }
.board__jump { display: none; }
.board__message { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); font-size: var(--fs-sm); }
.board__message--alert { background: var(--st-overdue-bg); color: var(--st-overdue); }
.board__message--status { background: var(--st-done-bg); color: var(--st-done); }
.board__columns {
  display: grid;
  grid-template-columns: repeat(5, minmax(196px, 1fr));
  gap: var(--sp-3);
  align-items: start;
  overflow-x: auto;
  padding-bottom: var(--sp-2);
}
.board__chip {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 32px;
  padding: 0 var(--sp-3);
  border: 1px solid var(--border-strong);
  border-radius: var(--r-full);
  background: var(--bg-sheet);
  color: var(--text-2);
  font: 500 var(--fs-sm) var(--font);
  cursor: pointer;
}
.board__chip.is-on { border-color: transparent; background: var(--primary-subtle); color: var(--primary-text); font-weight: 600; }

/* R1, R2: on phones the columns stack at full width; the chips wrap and stay pinned */
@media (max-width: 900px) {
  .board__jump {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 calc(-1 * var(--sp-4));
    padding: var(--sp-2) var(--sp-4);
    border-bottom: 1px solid var(--border);
    background: var(--bg-sheet);
  }
  .board__columns { grid-template-columns: minmax(0, 1fr); overflow-x: visible; }
}
</style>
