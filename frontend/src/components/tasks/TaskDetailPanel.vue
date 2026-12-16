<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { X, MessagesSquare, Link2, CircleDot, Flag, Gauge, UserRound, UserCheck, Tag } from '@lucide/vue';
import { useTaskStore } from '@/stores/entities/taskStore';
import { useTemplateStore } from '@/stores/entities/templateStore';
import { useTaskChat } from '@/composables/useTaskChat';
import { STATUSES, statusOf } from '@/config/taskStatus';
import { PRIORITIES } from '@/config/priorities';
import { isLocked, taskRights } from '@/utils/tasks';
import { serverMessage } from '@/utils/serverMessage';
import UiMenu from '@/components/ui/UiMenu.vue';
import UiIconButton from '@/components/ui/UiIconButton.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiProgress from '@/components/ui/UiProgress.vue';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import StatusChip from '@/components/ui/StatusChip.vue';
import PriorityFlag from '@/components/ui/PriorityFlag.vue';
import DeadlineBox from './DeadlineBox.vue';
import SubtaskList from './SubtaskList.vue';
import TaskMembersList from './TaskMembersList.vue';
import TaskSubmissions from './TaskSubmissions.vue';
import TaskComments from './TaskComments.vue';
import TaskGradeRemarks from './TaskGradeRemarks.vue';
import TaskLockNotice from './TaskLockNotice.vue';

// #147 FE9 (frames 6-2, 7-2; decisions Q10, Q11, R2): a task's detail as a
// panel over the board at /tasks/:id; full screen on phones. The focus stays
// inside and goes back to where it came from (the card) when it closes.
const props = defineProps({
  role: { type: String, default: null },
  userId: { type: [Number, String], default: null },
  people: { type: Object, default: () => ({}) },
  now: { type: Date, default: null },
});
const emit = defineEmits(['edit', 'delete', 'rule']);

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const taskStore = useTaskStore();
const panel = ref(null);
const loaded = ref(null);
const missing = ref(false);
const loading = ref(false);
// only the newest load may fill the panel (FE9 review)
let loadSeq = 0;
const openTaskChat = useTaskChat();
const message = ref(null);
const submissionCount = ref(0);
let returnFocusTo = null;

const id = computed(() => Number(route.params.id));
const task = computed(() => taskStore.tasks.find((t) => t.task_id === id.value)
  ?? (loaded.value?.task_id === id.value ? loaded.value : null));
// an address that is no task id, or a task that left the store and couldn't be loaded
const notFound = computed(() => missing.value || (!loading.value && !task.value));
const me = computed(() => (props.userId == null ? null : String(props.userId)));
const isTeacher = computed(() => ['teacher', 'admin', 'superuser'].includes(props.role));
const isCreator = computed(() => me.value !== null && String(task.value?.created_by) === me.value);
// the same rights as the board's menu (utils/tasks.js)
// #174 SR5: over the tasks above it too, as the server decides
const rights = computed(() => (task.value ? taskRights(task.value, props.userId, props.role, taskStore.tasks) : {}));
const canEdit = computed(() => Boolean(rights.value.edit));
const canMove = computed(() => Boolean(rights.value.status));
const canDelete = computed(() => Boolean(rights.value.delete));
const canTemplate = computed(() => Boolean(rights.value.template));
const subtaskCount = computed(() => taskStore.tasks.filter((t) => t.parent_task_id === id.value).length);
const parent = computed(() => taskStore.tasks.find((t) => t.task_id === task.value?.parent_task_id));
const creator = computed(() => {
  const user = task.value?.users_tasks_created_byTousers;
  return user ? `${user.firstname} ${user.lastname}` : props.people[task.value?.created_by] ?? null;
});
// #179 (finding 7): who the task is assigned to
const assignee = computed(() => {
  const id = task.value?.assigned_to;
  if (id == null) return null;
  const user = task.value?.users_tasks_assigned_toTousers;
  return user ? `${user.firstname} ${user.lastname}` : props.people[id] ?? `#${id}`;
});
const tags = computed(() => (task.value?.task_tags ?? []).map((e) => e.tags?.name).filter(Boolean));

const menuItems = computed(() => [
  ...(canEdit.value ? [{ id: 'edit', label: t('board.edit') }] : []),
  ...(canTemplate.value ? [{ id: 'template', label: t('detail.saveTemplate') }] : []),
  ...(canDelete.value ? [{ id: 'delete', label: t('board.delete'), danger: true }] : []),
]);
const statusItems = computed(() => STATUSES.map((s) => ({
  id: s.id, label: t(s.labelKey), checked: s.id === task.value?.status,
  disabled: s.id === 'COMPLETED' && (task.value?.progress ?? 0) < 100 && task.value?.status !== 'COMPLETED',
})));
const priorityItems = computed(() => PRIORITIES.map((p) => ({ id: p.id, label: p.label, checked: p.id === task.value?.priority_id })));
// the count apart from the name, so a narrow tab shortens the name, never the
// count; the title holds the whole label (follow-up review)
const tabs = computed(() => [
  { key: 'overview', name: t('detail.overview'), count: null },
  { key: 'subtasks', name: t('detail.subtasks'), count: subtaskCount.value },
  { key: 'submissions', name: t('detail.submissions'), count: submissionCount.value },
  { key: 'comments', name: t('detail.comments'), count: task.value?._count?.comments ?? 0 },
].map((tab) => ({ ...tab, label: tab.count === null ? tab.name : `${tab.name} ${tab.count}` })));

const say = (tone, text) => { message.value = { tone, text }; };

async function load() {
  const seq = ++loadSeq;
  missing.value = false;
  // the board without /:id, or an address that is no task id
  if (route.params.id === undefined) return;
  if (!Number.isInteger(id.value)) {
    missing.value = true;
    return;
  }
  if (taskStore.tasks.some((t) => t.task_id === id.value)) return;
  loading.value = true;
  try {
    const answer = await taskStore.getTaskById(id.value);
    if (seq !== loadSeq) return;
    loaded.value = answer?.data ?? answer ?? null;
    missing.value = !loaded.value;
  } catch {
    if (seq === loadSeq) missing.value = true;
  } finally {
    if (seq === loadSeq) loading.value = false;
  }
}

function close() {
  router.push({ name: 'TaskList', query: route.query });
}

async function onMenu(choice) {
  if (choice === 'edit') emit('edit', task.value);
  else if (choice === 'delete') emit('delete', task.value);
  else if (choice === 'template') {
    try {
      await useTemplateStore().addTemplate({ name: task.value.title, description: task.value.description || '' });
      say('status', t('detail.templateSaved'));
    } catch (error) {
      say('alert', serverMessage(error) ?? t('detail.templateError'));
    }
  }
}

async function change(update) {
  message.value = null;
  try {
    if (update.status) await taskStore.changeStatus(task.value.task_id, update.status);
    else await taskStore.editTask(task.value.task_id, update);
  } catch (error) {
    say('alert', serverMessage(error) ?? t('board.moveFailed'));
  }
}

// a subtask's tick (T100: only from 100 %; a locked one doesn't move)
async function moveSubtask(sub, status) {
  if (status === 'COMPLETED' && (sub.progress ?? 0) < 100) return say('alert', t('board.needs100'));
  if (isLocked(sub)) return say('alert', t('board.lockedMove'));
  try {
    await taskStore.changeStatus(sub.task_id, status);
  } catch (error) {
    say('alert', serverMessage(error) ?? t('board.moveFailed'));
  }
}

async function openChat() {
  if (!(await openTaskChat(task.value.task_id))) say('alert', t('detail.chatError'));
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(new URL(router.resolve({ name: 'TaskDetail', params: { id: id.value } }).href, window.location.origin).href);
    say('status', t('detail.linkCopied'));
  } catch {
    say('alert', t('detail.linkError'));
  }
}

function jump(key) {
  document.getElementById(`detail-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function onKeydown(event) {
  if (event.key === 'Escape') {
    // a field handles its own Escape; the panel must not close over a
    // half-written text (FE9 review). Inner dialogs (grading, removing a
    // member) are teleported UiDialogs since FE10: their Escape never gets here
    if (event.target.closest?.('textarea, input, select')) return;
    event.stopPropagation();
    close();
    return;
  }
  if (event.key !== 'Tab') return;
  const items = [...(panel.value?.querySelectorAll(FOCUSABLE) ?? [])];
  if (!items.length) return;
  const [first, last] = [items[0], items[items.length - 1]];
  if (!items.includes(document.activeElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

watch(id, load);
onMounted(async () => {
  returnFocusTo = document.activeElement;
  await load();
  await nextTick();
  panel.value?.focus();
});
onBeforeUnmount(() => {
  if (returnFocusTo && document.contains(returnFocusTo)) returnFocusTo.focus();
});
</script>

<template>
  <div class="detail-backdrop" @mousedown.self="close">
    <div ref="panel" class="detail" role="dialog" aria-modal="true" aria-labelledby="detail-title" tabindex="-1" @keydown="onKeydown">
      <header class="detail__head">
        <UiIconButton :label="t('common.close')" @click="close"><X aria-hidden="true" /></UiIconButton>
        <span class="detail__crumb">{{ parent?.title ?? (subtaskCount ? t('detail.project') : t('detail.task')) }}</span>
        <template v-if="task">
          <UiButton size="sm" class="detail__chat" @click="openChat"><template #icon><MessagesSquare aria-hidden="true" /></template>{{ t('board.chat') }}</UiButton>
          <UiIconButton :label="t('detail.copyLink')" @click="copyLink"><Link2 aria-hidden="true" /></UiIconButton>
          <UiMenu v-if="menuItems.length" :label="t('board.menu', { title: task.title })" :items="menuItems" @select="onMenu" />
        </template>
      </header>

      <p v-if="notFound" class="detail__missing">{{ t('detail.notFound') }}</p>
      <template v-else-if="task">
        <nav class="detail__tabs" :aria-label="t('detail.sections')">
          <button v-for="tab in tabs" :key="tab.key" type="button" :title="tab.label" @click="jump(tab.key)">
            <span class="detail__tab-name">{{ tab.name }}</span><span v-if="tab.count !== null" class="detail__tab-count num">&nbsp;{{ tab.count }}</span>
          </button>
        </nav>
        <!-- keyed by task: another task in the same panel loads its sections anew -->
        <div :key="task.task_id" class="detail__body">
          <p v-if="message" :role="message.tone" class="detail__message" :class="`is-${message.tone}`">{{ message.text }}</p>
          <section id="detail-overview" class="detail__section">
            <h2 id="detail-title" class="detail__title">{{ task.title }}</h2>
            <TaskLockNotice v-if="isLocked(task)" :task="task" :can-unlock="isCreator" />
            <DeadlineBox :deadline="task.deadline" :done="task.status === 'COMPLETED'" :now="now" />
            <dl class="meta">
              <div><dt><CircleDot aria-hidden="true" />{{ t('detail.status') }}</dt><dd data-test="status">
                <UiMenu v-if="canMove" chip align="start" :label="t('detail.status')" :text="t(statusOf(task.status).labelKey)" :items="statusItems" @select="change({ status: $event })" />
                <StatusChip v-else :status="task.status" /></dd></div>
              <div><dt><Flag aria-hidden="true" />{{ t('toolbar.priority') }}</dt><dd data-test="priority">
                <UiMenu v-if="canEdit" chip align="start" :label="t('toolbar.priority')" :text="PRIORITIES.find((p) => p.id === task.priority_id)?.label ?? '–'" :items="priorityItems" @select="change({ priority_id: $event })" />
                <PriorityFlag v-else-if="task.priority_id" :priority="task.priority_id" /></dd></div>
              <div><dt><Gauge aria-hidden="true" />{{ t('detail.progress') }}</dt><dd class="meta__progress">
                <UiProgress :value="task.progress ?? 0" :label="t('detail.progress')" /><span class="num">{{ task.progress ?? 0 }} %</span></dd></div>
              <div><dt><UserRound aria-hidden="true" />{{ t('detail.createdBy') }}</dt><dd>
                <UiAvatar v-if="creator" :name="creator" size="sm" /><span>{{ creator ?? '–' }}</span></dd></div>
              <div><dt><UserCheck aria-hidden="true" />{{ t('detail.assignedTo') }}</dt><dd data-test="assignee">
                <UiAvatar v-if="assignee" :name="assignee" size="sm" /><span>{{ assignee ?? '–' }}</span></dd></div>
              <div><dt><Tag aria-hidden="true" />{{ t('toolbar.tags') }}</dt><dd class="meta__tags">
                <span v-for="tag in tags" :key="tag" class="meta__tag">{{ tag }}</span><span v-if="!tags.length">–</span></dd></div>
            </dl>
            <template v-if="task.description">
              <h3>{{ t('detail.description') }}</h3>
              <p class="detail__description">{{ task.description }}</p>
            </template>
          </section>
          <section id="detail-subtasks" class="detail__section">
            <SubtaskList :task="task" :tasks="taskStore.tasks" :people="people" :can-edit="canEdit" :can-tick="canMove"
              @move="moveSubtask" @rule="emit('rule', task)" @add="emit('edit', task)" />
          </section>
          <section class="detail__section">
            <TaskMembersList :task-id="task.task_id" />
          </section>
          <section id="detail-submissions" class="detail__section">
            <TaskSubmissions :task-id="task.task_id" :role="role" @count="submissionCount = $event" />
          </section>
          <section id="detail-comments" class="detail__section">
            <h3>{{ t('detail.comments') }}</h3>
            <TaskGradeRemarks :task-id="task.task_id" :can-write="isTeacher" />
            <TaskComments :task-id="task.task_id" />
          </section>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped src="./task-detail.css"></style>
