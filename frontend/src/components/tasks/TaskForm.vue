<template>
  <!-- #147 FE10: create and edit as a UiDialog; edit opens from the panel's "Bearbeiten" -->
  <UiDialog :open="true" :title="task?.task_id ? t('form.editTitle') : t('form.newTitle')" size="lg" :close-on-backdrop="false" keep-on-field-escape @update:open="close">
    <!-- Feature #27: why the task is locked, and the creator's unlock -->
    <TaskLockNotice v-if="isTaskLocked" :task="task" :can-unlock="canUnlockTask" @unlocked="close" />

    <form id="task-form" class="task-form" novalidate :class="{ 'is-locked': isTaskLocked }" @submit.prevent="submitTask">
      <section class="task-form__section">
        <TaskTemplateSelector v-if="!task?.task_id" @templateSelected="applyTemplate" />
        <UiField v-slot="field" id="title" :label="t('form.title')" :error="errors.title ? t(errors.title) : ''">
          <UiInput :id="field.id" v-model="formData.title" :invalid="field.invalid" :described-by="field.describedBy" :disabled="isTaskLocked"
            :placeholder="t('form.titlePlaceholder')" @blur="validateTitle(formData.title, props.task?.task_id)" @input="errors.title = ''" />
        </UiField>
        <UiField v-slot="field" id="description" :label="formData.priority_id >= 3 ? t('form.descriptionRequired') : t('form.description')"
          :help="formData.priority_id >= 3 ? t('form.descriptionHint') : ''" :error="errors.description ? t(errors.description) : ''">
          <UiTextarea :id="field.id" v-model="formData.description" :rows="3" :invalid="field.invalid" :described-by="field.describedBy" :disabled="isTaskLocked"
            @blur="validateDescription(formData.description, formData.priority_id)" @input="errors.description = ''" />
        </UiField>
        <div class="task-form__pair">
          <UiField v-slot="field" id="priority_id" :label="t('toolbar.priority')">
            <select :id="field.id" v-model.number="formData.priority_id" class="ui-control" :disabled="isTaskLocked"
              @change="validateDescription(formData.description, formData.priority_id)">
              <option v-for="priority in PRIORITIES" :key="priority.id" :value="priority.id">{{ priority.label }}</option>
            </select>
          </UiField>
          <UiField v-slot="field" id="status" :label="t('detail.status')" :error="errors.status ? t(errors.status) : ''"
            :help="!errors.status && warnings.status ? t(warnings.status) : ''">
            <select :id="field.id" v-model="formData.status" class="ui-control" :aria-invalid="field.invalid ? 'true' : undefined"
              :aria-describedby="field.describedBy" :disabled="isTaskLocked" @change="validateStatusProgress(formData.status, formData.progress)">
              <option v-for="status in STATUSES" :key="status.id" :value="status.id">{{ t(status.labelKey) }}</option>
            </select>
          </UiField>
        </div>
        <!-- T59 (M18, decision Q8e): tags, comma-separated -->
        <UiField v-slot="field" id="tags" :label="t('toolbar.tags')" :help="t('form.tagsHint')">
          <UiInput :id="field.id" v-model="formData.tags" :described-by="field.describedBy" :disabled="isTaskLocked" :placeholder="t('form.tagsPlaceholder')" />
        </UiField>
      </section>

      <section class="task-form__section">
        <UiField v-slot="field" id="deadline" :label="t('form.deadline')" :error="errors.deadline ? t(errors.deadline) : ''">
          <DeadlineField :id="field.id" v-model="formData.deadline" :invalid="field.invalid" :described-by="field.describedBy" :disabled="isTaskLocked || !canPlan"
            @update:model-value="onDeadline" />
        </UiField>
        <UiField v-if="task?.task_id" v-slot="field" id="progress" :label="t('detail.progress')" :error="errors.progress ? t(errors.progress) : ''">
          <div class="task-form__progress">
            <input :id="field.id" v-model.number="formData.progress" type="range" min="0" max="100" :disabled="isTaskLocked"
              :aria-describedby="field.describedBy" @input="validateStatusProgress(formData.status, formData.progress)" />
            <span class="num">{{ formData.progress }} %</span>
          </div>
        </UiField>
      </section>

      <section v-if="canAddSubtasks" class="task-form__section">
        <SubtaskBuilder v-model="subtasks" />
      </section>

      <section class="task-form__section">
        <!-- #179 (finding 7, D2): one person, optional, from the member picker's people -->
        <UiField v-slot="field" id="assigned_to" :label="t('form.assignee')" :help="t('form.assigneeHint')">
          <select :id="field.id" v-model="formData.assigned_to" class="ui-control" :aria-describedby="field.describedBy"
            :disabled="isTaskLocked || !canPlan || isLoadingUsers">
            <option value="">{{ t('form.assigneeNone') }}</option>
            <option v-for="user in assigneeOptions" :key="user.user_id" :value="String(user.user_id)">{{ personLabel(user) }}</option>
          </select>
        </UiField>
        <UiField v-if="!task?.task_id" v-slot="field" id="creation-members" :label="t('form.members')" :help="t('form.membersHint')">
          <select :id="field.id" v-model="creationMembers" class="ui-control task-form__members" multiple size="4"
            :aria-describedby="field.describedBy" :disabled="isTaskLocked || isLoadingUsers">
            <option v-for="user in selectableUsers" :key="user.user_id" :value="user.user_id">{{ personLabel(user) }}</option>
          </select>
        </UiField>
        <TaskMemberChips v-if="!task?.task_id && selectedMembersForDisplay.length > 0" :members="selectedMembersForDisplay" @remove="removeMember" />
        <TaskMembersList v-if="task?.task_id" :taskId="task.task_id" :creatorId="task.created_by" :assignedToId="task.assigned_to"
          @members-updated="handleMembersUpdated" />
      </section>

      <!-- the calendar has no detail panel, so its form keeps the thread (FE10 review) -->
      <section v-if="thread && task?.task_id" class="task-form__section">
        <TaskGradeRemarks :task-id="task.task_id" :can-write="isTeacher" />
        <TaskComments :task-id="task.task_id" />
      </section>

      <p v-if="showSummary && hasErrors" class="error-summary" role="alert">{{ t('form.fixErrors') }}</p>
      <p v-if="serverError" class="error-summary" role="alert" data-test="server-error">{{ serverError }}</p>
    </form>

    <template #footer>
      <p v-if="templateMessage" class="task-form__note" role="status">{{ t(templateMessage) }}</p>
      <!-- T110 (M18): save the task as a template (name and description, decision H2) -->
      <UiButton data-test="save-as-template" variant="ghost" :disabled="!formData.title" @click="saveAsTemplate">{{ t('detail.saveTemplate') }}</UiButton>
      <UiButton data-test="cancel" @click="close">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="task-form" variant="primary" data-test="submit" :disabled="isTaskLocked">
        {{ task?.task_id ? t('form.save') : t('form.create') }}
      </UiButton>
    </template>
  </UiDialog>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { STATUSES } from '@/config/taskStatus';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import UiButton from '@/components/ui/UiButton.vue';
import DeadlineField from '@/components/tasks/DeadlineField.vue';
import TaskComments from '@/components/tasks/TaskComments.vue';
import TaskGradeRemarks from '@/components/tasks/TaskGradeRemarks.vue';
import { formatDateKey } from '@/composables/useCalendarUtils';
import '@/components/ui/ui-control.css';
import { useTaskValidation } from '@/composables/useTaskValidation';
import TaskTemplateSelector from '@/components/tasks/TaskTemplateSelector.vue';
import { useTemplateStore } from '@/stores/entities/templateStore';
import { PRIORITIES } from '@/config/priorities';
import SubtaskBuilder from '@/components/tasks/SubtaskBuilder.vue';
import TaskMembersList from '@/components/tasks/TaskMembersList.vue';
import TaskLockNotice from '@/components/tasks/TaskLockNotice.vue';
import TaskMemberChips from '@/components/tasks/TaskMemberChips.vue';
import { useTaskStore } from '@/stores/entities/taskStore';
import { taskRights } from '@/utils/tasks';
import { useAuthStore } from '@/stores/authStore';
import { useUserStore } from '@/stores/entities/userStore';
import { personLabel } from '@/utils/people';

// M25 (decision Q19): data through stores, not the api/ layer
const userStore = useUserStore();
const { t } = useI18n();
const props = defineProps({
  task: { type: Object, default: null },
  // the calendar has no detail panel: its form shows the remarks and comments
  thread: { type: Boolean, default: false },
  // a save error from the page, shown in the dialog (FE11 review)
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['save', 'save-with-subtasks', 'close']);
const taskStore = useTaskStore();
const authStore = useAuthStore();

const {
  errors,
  warnings,
  hasErrors,
  validateTitle,
  validateDescription,
  validateDeadline,
  validateStatusProgress,
  validateAll
} = useTaskValidation(props.existingTasks)

/**
 * Feature #27: task locking - per student, not global
 * A task is locked only FOR THIS STUDENT once THEIR document was graded
 */
const isTaskLocked = computed(() => {
  // Use the new per-student lock info from the backend
  if (props.task?.is_student_submission_locked) {
    return true;
  }
  // Fall back to the global lock (for creators/teachers who lock the task manually)
  return props.task?.is_locked && props.task?.created_by === authStore.userId;
});

const isTaskCreator = computed(() => props.task?.created_by === authStore.userId);
// #174 SR5: the deadline of an existing task is its owner's (creator, admin)
const canPlan = computed(() => !props.task?.task_id
  || taskRights(props.task, authStore.userId, (authStore.userRole || '').toLowerCase(), taskStore.tasks).plan);
const isTeacher = computed(() => ['teacher', 'admin', 'superuser'].includes((authStore.userRole || '').toLowerCase()));
// T41, decision Q2 (M16): the backend lets only the root task's creator,
// assignee and members add subtasks, so the builder shows only for them; a
// new task starts a project of its own
const rootTask = computed(() => {
  let task = props.task;
  const seen = new Set();
  while (task?.parent_task_id && !seen.has(task.task_id)) {
    seen.add(task.task_id);
    const parent = (taskStore.tasks || []).find((t) => String(t.task_id) === String(task.parent_task_id));
    if (!parent) break;
    task = parent;
  }
  return task;
});
const isInvolvedInRoot = computed(() => {
  const root = rootTask.value;
  const userId = String(authStore.userId);
  const members = Array.isArray(root?.task_members) ? root.task_members : [];
  return [root?.created_by, root?.assigned_to, ...members.map((m) => m?.user_id)]
    .some((id) => id != null && String(id) === userId);
});
const canAddSubtasks = computed(() => (props.task?.task_id ? isInvolvedInRoot.value : true));
const canUnlockTask = computed(() => isTaskLocked.value && isTaskCreator.value);

// #147 FE10 (decision K5): the deadline in the browser's local time, as the
// board and the panel show it ("YYYY-MM-DDTHH:mm" without a zone is local)
function formatForInput(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return `${formatDateKey(d)}T${d.toTimeString().slice(0, 5)}`;
}
function formatForSubmit(localValue) {
  return localValue ? new Date(localValue).toISOString() : null;
}

const formData = reactive({
  title: props.task?.title || '',
  description: props.task?.description || '',
  deadline: formatForInput(props.task?.deadline) || '',
  priority_id: props.task?.priority_id || 2,
  status: props.task?.status || 'TODO',
  progress: props.task?.progress || 0,
  // T59 (M18): the tag names, edited as one comma-separated text
  tags: (props.task?.task_tags || []).map((t) => t.tags?.name).filter(Boolean).join(', '),
  // T110 (M18): the template the new task is created from
  template_id: null,
  // #179 (finding 7): the select's value, '' for nobody
  assigned_to: props.task?.assigned_to != null ? String(props.task.assigned_to) : '',
});

// an update replaces the tags, so they are sent only after a change (M18)
const initialTags = formData.tags;
// #179: likewise the assignee, which only its owner may change (#174 SR5)
const initialAssignee = formData.assigned_to;

const parseTags = (text) =>
  String(text || '').split(',').map((tag) => tag.trim()).filter((tag) => tag.length > 0);

const subtasks = ref(
  props.task?.task_id ? taskStore.getSubtasks(props.task.task_id).map(st => ({
    task_id: st.task_id,
    title: st.title,
    priority_id: st.priority_id,
    status: st.status,
    progress: st.progress
  })) : []
);

// a full date and time is checked at once; a date alone only once an error
// shows (the time usually follows), else on submit (FE10 review)
function onDeadline(value) {
  if (value.includes('T') || errors.deadline) validateDeadline(value);
}
const showSummary = ref(false);
const creationMembers = ref([]);
const selectableUsers = ref([]);
const isLoadingUsers = ref(false);

// #179 (finding 7): the people to assign; the current assignee stays
// listed even when the selection list doesn't have them
const assigneeOptions = computed(() => {
  const id = props.task?.assigned_to;
  if (id == null || selectableUsers.value.some((u) => u.user_id === Number(id))) return selectableUsers.value;
  const known = props.task?.users_tasks_assigned_toTousers;
  return [...selectableUsers.value, { user_id: Number(id), firstname: known?.firstname ?? `#${id}`, lastname: known?.lastname ?? '' }];
});

onMounted(async () => {
  // an existing task's members load their own list (TaskMembersList); the
  // assignee needs the people only when it may change
  if (props.task?.task_id && !canPlan.value) {
    return;
  }

  try {
    isLoadingUsers.value = true;
    // #164 G16: the selection list needs no manage_users, unlike GET /users
    const response = await userStore.fetchForSelection();
    const users = response?.data?.data ?? response?.data ?? [];
    selectableUsers.value = Array.isArray(users) ? users : [];
  } catch (error) {
    console.error('Fehler beim Laden der Benutzer für Task-Mitglieder:', error);
    selectableUsers.value = [];
  } finally {
    isLoadingUsers.value = false;
  }
});

// T110 (07_…:225, decision H2): the template fills title and description;
// the user sets deadline, priority and assignee
const applyTemplate = (template) => {
  // "Keine Vorlage": the link goes, what the user typed stays
  if (!template) {
    formData.template_id = null;
    return;
  }
  formData.title = template.name || '';
  formData.description = template.description || '';
  formData.template_id = template.template_id ?? null;
};

const templateMessage = ref('');
const saveAsTemplate = async () => {
  try {
    // the store only when it's needed, so the form works without templates
    await useTemplateStore().addTemplate({ name: formData.title, description: formData.description || '' });
    templateMessage.value = 'detail.templateSaved';
  } catch {
    templateMessage.value = 'detail.templateError';
  }
};

const submitTask = () => {
  showSummary.value = true;
  if (!validateAll(formData, props.task?.task_id)) { 
    return; 
  }
  const taskData = {
    title: formData.title,
    description: formData.description || '',
    deadline: formData.deadline ? formatForSubmit(formData.deadline) : null,
    priority_id: formData.priority_id || 2,
    status: formData.status || 'TODO',
    progress: formData.progress ?? 0,
    ...(formData.tags !== initialTags && { tags: parseTags(formData.tags) }),
    ...(formData.template_id && { template_id: formData.template_id }),
    ...(formData.assigned_to !== initialAssignee && { assigned_to: formData.assigned_to ? Number(formData.assigned_to) : null }),
    ...(props.task?.task_id && { task_id: props.task.task_id })
  };

  if (!props.task?.task_id && creationMembers.value.length > 0) {
    taskData.member_user_ids = creationMembers.value.map((id) => Number(id));
  }

  if (subtasks.value.length > 0) {
    emit('save-with-subtasks', { taskData, subtasks: subtasks.value });
  } else {
    emit('save', taskData);
  }

  showSummary.value = false;
};

const close = () => {
  emit('close');
};

const handleMembersUpdated = (members) => {
  // Optional: Handle members update if needed
  // For now, just log it
  console.log('Members updated:', members);
};

/**
 * Shows the selected members as chips
 */
const selectedMembersForDisplay = computed(() => {
  return creationMembers.value
    .map((userId) => selectableUsers.value.find((u) => u.user_id === Number(userId)))
    .filter(Boolean);
});

const removeMember = (userId) => {
  creationMembers.value = creationMembers.value.filter((id) => Number(id) !== Number(userId));
};
</script>

<style scoped>
.task-form { display: grid; gap: var(--sp-5); }
.task-form.is-locked { opacity: 0.75; }
.task-form__section { display: grid; gap: var(--sp-4); padding-bottom: var(--sp-5); border-bottom: 1px solid var(--border); }
.task-form__section:last-of-type { padding-bottom: 0; border-bottom: 0; }
.task-form__pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-3); }
.task-form__progress { display: flex; align-items: center; gap: var(--sp-3); }
.task-form__progress input { flex: 1; accent-color: var(--primary); }
.task-form__members { height: auto; padding: var(--sp-1); }
.error-summary { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-size: var(--fs-sm); }
.task-form__note { margin: 0 auto 0 0; color: var(--st-done); font-size: var(--fs-sm); }
@media (max-width: 600px) { .task-form__pair { grid-template-columns: 1fr; } }
</style>
