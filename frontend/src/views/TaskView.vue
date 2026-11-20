<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { LayoutGrid, List, Plus } from '@lucide/vue';
import { useRoute, useRouter } from 'vue-router';
import { useTaskStore } from '@/stores/entities/taskStore';
import { withoutKeys } from '@/utils/withoutKeys';
import { serverMessage } from '@/utils/serverMessage';
import { useAuthStore } from '@/stores/authStore';
import { useTaskFilters, tagNames } from '@/composables/useTaskFilters';
import { useUserStore } from '@/stores/entities/userStore';
import { useMediaQuery, PHONE_QUERY } from '@/composables/useMediaQuery';
import TaskBoard from '@/components/tasks/TaskBoard.vue';
import TaskList from '@/components/tasks/TaskList.vue';
import TaskToolbar from '@/components/tasks/TaskToolbar.vue';
import UiSegmented from '@/components/ui/UiSegmented.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import TaskForm from '@/components/tasks/TaskForm.vue';
import TaskDeleteDialog from '@/components/tasks/TaskDeleteDialog.vue';
import RuleBuilder from '@/components/tasks/RuleBuilder.vue';
import GradeModal from '@/components/tasks/GradeModal.vue';
import { useTaskMemberStore } from '@/stores/entities/taskMemberStore';

// M25 (decision Q19): data through stores, not the api/ layer
const taskMemberStore = useTaskMemberStore();
const route = useRoute();
const router = useRouter();
const taskStore = useTaskStore();
const authStore = useAuthStore();
const userStore = useUserStore();
const { t } = useI18n();
const isPhone = useMediaQuery(PHONE_QUERY);
const role = computed(() => (authStore.userRole || '').toLowerCase() || null);

// #147 FE8 (decision Q7): board or list, kept in the address (/tasks?ansicht=liste)
const view = computed(() => (route.query.ansicht === 'liste' ? 'list' : 'board'));
const views = computed(() => [
  { value: 'board', label: t('tasks.board'), icon: LayoutGrid },
  { value: 'list', label: t('tasks.list'), icon: List },
]);
function setView(next) {
  const query = withoutKeys(route.query, 'ansicht');
  router.replace({ query: next === 'list' ? { ...query, ansicht: 'liste' } : query });
}

// the members' names for the cards' avatars (the chat's user list)
const people = ref({});
async function loadPeople() {
  try {
    const answer = await userStore.fetchForSelection();
    const users = [answer?.data?.data, answer?.data, answer].find(Array.isArray) ?? [];
    people.value = Object.fromEntries(users.map((u) => [u.user_id, `${u.firstname} ${u.lastname}`]));
  } catch {
    // the avatars show the id instead
  }
}

const activeModal = ref(null);
const selectedTask = ref(null);
const showRulePrompt = ref(false);
const newlyCreatedTask = ref(null);

const searchQuery = ref('');
const filterStatus = ref('all');
const sortBy = ref('date');
const filterPriority = ref('all');
const filterDue = ref('all');
const filterMine = ref(false);
const filterTag = ref('all');

const { filteredAndSorted: filteredAndSortedTasks } = useTaskFilters(
  computed(() => taskStore.tasks),
  searchQuery,
  filterStatus,
  sortBy,
  { filterPriority, filterDue, filterMine, filterTag, userId: computed(() => authStore.userId) }
);

// #147 FE8: the toolbar edits all filters as one object
const filters = computed(() => ({
  search: searchQuery.value, mine: filterMine.value, priority: filterPriority.value, due: filterDue.value,
  tag: filterTag.value, sortBy: sortBy.value, status: filterStatus.value,
}));
function setFilters(next) {
  searchQuery.value = next.search;
  filterMine.value = next.mine;
  filterPriority.value = next.priority;
  filterDue.value = next.due;
  filterTag.value = next.tag;
  sortBy.value = next.sortBy;
  filterStatus.value = next.status;
}
const tags = computed(() => tagNames(taskStore.tasks));

// the board's and the list's menu actions
function onAction(id, task) {
  if (id === 'edit') openTaskForm(task);
  else if (id === 'delete') openDeleteDialog(task);
  else if (id === 'rule') openRuleBuilder(task);
  else if (id === 'grade') openGradeModal(task);
}

const subtasksForRuleBuilder = computed(() => {
  if (!selectedTask.value) return [];

  const parentId = selectedTask.value.task_id || selectedTask.value.id;

  return taskStore.tasks.filter(t => t.parent_task_id === parentId);
});

onMounted(async () => {
  // the empty form needs no list: open it before the list arrives (or fails)
  openNewFromQuery();
  // the redirect to the detail panel needs no list either (FE9 review)
  openTaskFromQuery();
  loadPeople();
  await taskStore.getTasks();
  applyStatusFilter();
});

// Watcher for URL changes
watch(() => route.query.status, () => {
  applyStatusFilter();
});

// M26 (T42): /tasks?task=<id> still opens a task, now in its detail panel
// (#147 FE9: /tasks/<id>, decision Q10)
const openTaskFromQuery = () => {
  const id = Number(route.query.task);
  if (!id) return;
  router.replace({ name: 'TaskDetail', params: { id }, query: withoutKeys(route.query, 'task') });
};

// a card or row opens the task's detail panel over the board
const openDetail = (task) => {
  router.push({ name: 'TaskDetail', params: { id: task.task_id }, query: route.query });
};
watch(() => route.query.task, openTaskFromQuery);

// #147 FE5: "Neue Aufgabe" in the shell (P1, UC-10), /tasks?new=1; "new"
// leaves the address, so a reload doesn't open the form again
const openNewFromQuery = () => {
  if (!route.query.new) return;
  openTaskForm(null);
  router.replace({ query: withoutKeys(route.query, 'new') });
};
watch(() => route.query.new, openNewFromQuery);

const applyStatusFilter = () => {
  // #147 FE7: the dashboard's "Überfällig" opens /tasks?due=overdue
  if (route.query.due) filterDue.value = route.query.due;
  const statusParam = route.query.status;
  if (statusParam) {
    filterStatus.value = statusParam;
  } else {
    filterStatus.value = 'all';
  }
};

const openTaskForm = (task = null) => {
  dialogSession++;
  dialogError.value = '';
  selectedTask.value = task;
  activeModal.value = 'form';
};

const openDeleteDialog = (task) => {
  dialogSession++;
  dialogError.value = '';
  selectedTask.value = task;
  activeModal.value = 'delete';
};

const openRuleBuilder = (task) => {
  dialogSession++;
  dialogError.value = '';
  selectedTask.value = task;
  activeModal.value = 'rule';
  showRulePrompt.value = false;
};

const openGradeModal = (task) => {
  selectedTask.value = task;
  activeModal.value = 'grade';
};

// the server's message, else the HTTP status text or the error's own
const errorReason = (error) => serverMessage(error) || error?.response?.statusText || error?.message || t('tasks.unknownError');

// #147 FE17: a failed save, delete or rule shows in its open dialog, a failed
// move of the list above it (no alert() any more). Each dialog opening is a
// new session; a request that fails after its dialog closed reports above
// the list instead, never inside another dialog (FE17 review)
const dialogError = ref('');
const listError = ref('');
let dialogSession = 0;
const report = (session, key, error) => {
  const text = t(key, { reason: errorReason(error) });
  if (session === dialogSession && activeModal.value) dialogError.value = text;
  else listError.value = text;
};
// the list message belongs to what the list showed (FE17 review)
watch(() => JSON.stringify(route.query), () => { listError.value = ''; });

const closeModal = () => {
  dialogSession++;
  dialogError.value = '';
  activeModal.value = null;
  selectedTask.value = null;
  showRulePrompt.value = false;
  newlyCreatedTask.value = null;
};

const saveTask = async (task) => {
  const session = dialogSession;
  try {
    const { member_user_ids, ...taskPayload } = task;
    const pendingMemberIds = Array.isArray(member_user_ids)
      ? [...new Set(member_user_ids.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0))]
      : [];

    const taskId = taskPayload.task_id || taskPayload.id;
    if (taskId) {
      await taskStore.editTask(taskId, taskPayload);
    } else {
      const createdTask = await taskStore.addTask(taskPayload);
      const createdTaskId = createdTask?.task_id || createdTask?.id;

      if (createdTaskId && pendingMemberIds.length > 0) {
        await Promise.allSettled(
          pendingMemberIds.map((userId) =>
            taskMemberStore.addMember(createdTaskId, { user_id: userId })
          ),
        );
      }
    }
    closeModal();
  } catch (error) {
    console.error('Fehler beim Speichern des Tasks:', error);
    report(session, 'tasks.saveError', error);
  }
};

const saveTaskWithSubtasks = async ({ taskData, subtasks }) => {
  const session = dialogSession;
  try {
    const { member_user_ids, ...taskPayload } = taskData;
    const pendingMemberIds = Array.isArray(member_user_ids)
      ? [...new Set(member_user_ids.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0))]
      : [];

    const taskId = taskPayload.task_id || taskPayload.id;
    if (taskId) {
      await taskStore.editTaskWithSubtasks(taskId, taskPayload, subtasks);
      closeModal();
    } else {
      const result = await taskStore.createTaskWithSubtasks(taskPayload, subtasks);

      const createdTaskId = result?.parentTask?.task_id || result?.parentTask?.id;
      if (createdTaskId && pendingMemberIds.length > 0) {
        await Promise.allSettled(
          pendingMemberIds.map((userId) =>
            taskMemberStore.addMember(createdTaskId, { user_id: userId })
          ),
        );
      }

      closeModal();

      if (subtasks.length > 0) {
        newlyCreatedTask.value = result.parentTask;
        showRulePrompt.value = true;
      }
    }
  } catch (error) {
    console.error('Fehler beim Speichern des Tasks mit Subtasks:', error);
    // the project exists already: the form closes, so saving again can't
    // create it twice; the list says what is missing (FE17 review)
    if (error?.parentTask) {
      closeModal();
      listError.value = t('tasks.partialError', { title: error.parentTask.title ?? '', reason: errorReason(error) });
      return;
    }
    report(session, 'tasks.saveError', error);
  }
};

const handleRulePromptYes = () => {
  if (!newlyCreatedTask.value) return;

  const targetId = newlyCreatedTask.value.task_id || newlyCreatedTask.value.id;
  const realStoreTask = taskStore.tasks.find(t => (t.task_id || t.id) === targetId);

  if (realStoreTask) {
    selectedTask.value = realStoreTask;
  } else {
    // Fallback
    selectedTask.value = newlyCreatedTask.value;
  }

  activeModal.value = 'rule';
  showRulePrompt.value = false;
};

const handleRulePromptNo = () => {
  showRulePrompt.value = false;
  newlyCreatedTask.value = null;
};


const deleteTask = async () => {
  if (!selectedTask.value) return;
  const session = dialogSession;

  try {
    const taskId = selectedTask.value.task_id || selectedTask.value.id;
    await taskStore.removeTask(taskId);
    closeModal();
    // the deleted task's panel closes with it
    if (Number(route.params.id) === Number(taskId)) router.push({ name: 'TaskList', query: route.query });
  } catch (error) {
    console.error('Fehler beim Löschen des Tasks:', error);
    report(session, 'tasks.deleteError', error);
  }
};

// the list's moves; the board moves its cards itself (with its messages)
const handleStatusChange = async (task, newStatus) => {
  listError.value = '';
  try {
    await taskStore.changeStatus(task.task_id, newStatus);
  } catch (error) {
    listError.value = t('tasks.moveError', { reason: errorReason(error) });
  }
};

const saveRule = async ({ rule, autoComplete }) => {
  if (!selectedTask.value) return;
  const session = dialogSession;

  try {
    const taskId = selectedTask.value.task_id || selectedTask.value.id;
    await taskStore.saveCompletionRule(taskId, rule, autoComplete);
    closeModal();
  } catch (error) {
    console.error('Fehler beim Speichern der Verknüpfungslogik:', error);
    report(session, 'tasks.ruleError', error);
  }
};
</script>

<template>
  <div class="tasks">
    <header class="tasks__head">
      <div class="tasks__title">
        <h1>{{ t('nav.tasks') }}</h1>
        <p class="tasks__sub">{{ t('tasks.subtitle') }}</p>
      </div>
      <div class="tasks__actions">
        <UiSegmented :model-value="view" :options="views" :label="t('tasks.view')" :icon-only="isPhone" @update:model-value="setView" />
        <UiButton variant="primary" class="tasks__new" @click="openTaskForm()"><template #icon><Plus aria-hidden="true" /></template>{{ t('nav.newTask') }}</UiButton>
      </div>
    </header>

    <TaskToolbar :filters="filters" :tags="tags" @update:filters="setFilters" />

    <p v-if="listError" class="tasks__error" role="alert">{{ listError }}</p>

    <TaskBoard v-if="view === 'board'" :tasks="filteredAndSortedTasks" :user-id="authStore.userId" :role="role"
      :people="people" @open="openDetail" @action="onAction" @add="openTaskForm({ status: $event })" />
    <TaskList v-else :tasks="filteredAndSortedTasks" :all-tasks="taskStore.tasks" :user-id="authStore.userId" :role="role"
      @open="openDetail" @move="handleStatusChange" @action="onAction" />

    <!-- #147 FE9: the detail panel at /tasks/:id, over the board -->
    <router-view v-slot="{ Component }">
      <component :is="Component" v-if="Component" :role="role" :user-id="authStore.userId" :people="people"
        @edit="openTaskForm" @delete="openDeleteDialog" @rule="openRuleBuilder" />
    </router-view>

    <TaskForm v-if="activeModal === 'form'" :task="selectedTask" :server-error="dialogError" @save="saveTask"
      @save-with-subtasks="saveTaskWithSubtasks" @close="closeModal" />

    <TaskDeleteDialog v-if="activeModal === 'delete'" :task="selectedTask" :error="dialogError" @delete="deleteTask" @close="closeModal" />

    <!-- #147 FE10: the rule builder is a UiDialog itself -->
    <RuleBuilder v-if="activeModal === 'rule'" :task-id="selectedTask.task_id || selectedTask.id" :initial-rule="selectedTask.completion_rule"
      :initial-auto-complete="selectedTask.auto_complete" :subtasks="subtasksForRuleBuilder" :error="dialogError" @save="saveRule" @close="closeModal" />

    <GradeModal v-if="activeModal === 'grade'" :task="selectedTask" @close="closeModal" />

    <!-- after a project with subtasks: set a completion rule now? (T105) -->
    <UiDialog :open="showRulePrompt" :title="t('tasks.rulePrompt.title')" size="sm" @update:open="handleRulePromptNo">
      <p class="tasks__prompt">{{ t('tasks.rulePrompt.text') }}</p>
      <template #footer>
        <UiButton @click="handleRulePromptNo">{{ t('tasks.rulePrompt.later') }}</UiButton>
        <UiButton variant="primary" @click="handleRulePromptYes">{{ t('tasks.rulePrompt.yes') }}</UiButton>
      </template>
    </UiDialog>
  </div>
</template>

<style scoped>
.tasks { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.tasks__error { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-size: var(--fs-sm); }
.tasks__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-3) var(--sp-4); }
.tasks__title { flex: 1 1 280px; min-width: 0; }
.tasks__title h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.tasks__sub { margin: 2px 0 0; color: var(--text-muted); }
.tasks__actions { display: flex; align-items: center; gap: var(--sp-3); }
.tasks__prompt { margin: 0; color: var(--text-2); }
/* phones: the floating "+" of the shell creates tasks */
@media (max-width: 900px) {
  .tasks__new { display: none; }
  /* frame 22-2: title and view switch in one row */
  .tasks__sub { display: none; }
  .tasks__title { flex: 1 1 auto; }
}
</style>
