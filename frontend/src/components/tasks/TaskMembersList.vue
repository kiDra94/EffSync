<template>
  <!-- T99, decision I4 (M38): for everyone with READ on the task; #147 FE9: the new design -->
  <div v-if="canRead" class="task-members-section">
    <h3 class="section-title">{{ t('detail.members') }}</h3>

    <p v-if="loading" class="members-loading">{{ t('members.loading') }}</p>

    <ul v-else-if="allMembers.length > 0" class="members-list">
      <li v-for="member in allMembers" :key="member.user_id" class="member-card">
        <!-- T47, decision Q8c (M27): the picture, loaded with the token -->
        <span class="member-avatar" aria-hidden="true">
          <UserAvatar :picture="member.profile_picture" :initials="getInitials(member.firstname, member.lastname)" />
        </span>
        <div class="member-info">
          <p class="member-name">{{ member.firstname }} {{ member.lastname }}
            <span v-if="member.role === 'creator'" class="badge badge-creator">{{ t('members.creator') }}</span>
            <span v-else-if="member.role === 'assigned'" class="badge badge-assigned">{{ t('members.assigned') }}</span>
          </p>
          <p class="member-email">{{ member.email }}</p>
        </div>
        <!-- T99, decision I4 (M38): the member's rights on this task -->
        <TaskMemberFlags :member="member"
          :editable="canChangeFlags && member.role === 'member' && !member.fixed_flags
            && Number(member.user_id) !== Number(currentUserId)"
          :busy="pendingFlags.has(member.user_id)"
          @change="(bit, checkbox) => changeFlag(member, bit, checkbox)" />
        <button v-if="canManageMembers && member.role === 'member' && ((member.flags & 1) === 0 || canChangeFlags)"
          type="button" class="btn-remove" :aria-label="t('members.remove', { name: `${member.firstname} ${member.lastname}` })"
          :title="t('members.remove', { name: `${member.firstname} ${member.lastname}` })" @click.stop.prevent="openRemoveDialog(member)">
          <X aria-hidden="true" />
        </button>
      </li>
    </ul>

    <p v-else class="empty-state">{{ t('members.none') }}</p>

    <!-- creator or WRITE permission -->
    <div v-if="canManageMembers" class="add-member-section">
      <label for="member-select" class="add-member-label">{{ t('members.add') }}</label>
      <div class="add-member-form">
        <select id="member-select" v-model="selectedUserIds" class="member-select" multiple size="5" aria-describedby="member-hint">
          <option v-for="user in availableUsers" :key="user.user_id" :value="user.user_id">
            {{ user.firstname }} {{ user.lastname }} ({{ user.email }})
          </option>
        </select>
        <button type="button" class="btn-add" :disabled="selectedUserIds.length === 0 || isAddingMember" @click.stop.prevent="addMembers">
          {{ isAddingMember ? t('members.adding') : t('members.addN', selectedUserIds.length) }}
        </button>
      </div>
      <p id="member-hint" class="add-member-hint">{{ t('members.hint') }}</p>
    </div>

    <TaskMemberRemoveDialog v-if="showRemoveDialog" :member="memberToRemove" @confirm="confirmRemove" @cancel="closeRemoveDialog" />

    <p v-if="successMessage" class="toast toast-success" role="status">{{ successMessage }}</p>
    <p v-if="errorMessage" class="toast toast-error" role="alert">{{ errorMessage }}</p>
  </div>
</template>

<script setup>
import { initials } from '@/utils/initials';
import { ref, computed, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from '@lucide/vue';
import { useTaskMemberStore } from '@/stores/entities/taskMemberStore';
import { useUserStore } from '@/stores/entities/userStore';
import { useAuthStore } from '@/stores/authStore';
import UserAvatar from '@/components/profile/UserAvatar.vue';
import TaskMemberFlags from '@/components/tasks/TaskMemberFlags.vue';
import TaskMemberRemoveDialog from '@/components/tasks/TaskMemberRemoveDialog.vue';

// M25 (decision Q19): data through stores, not the api/ layer
const taskMemberStore = useTaskMemberStore();
const userStore = useUserStore();
const { t } = useI18n();
const props = defineProps({
  taskId: {
    type: Number,
    required: true
  },
  creatorId: {
    type: Number,
    required: true
  },
  assignedToId: {
    type: Number,
    default: null
  }
});

const emit = defineEmits(['members-updated']);

// State
const members = ref([]);
const allUsers = ref([]);
const selectedUserIds = ref([]);
const loading = ref(false);
const isAddingMember = ref(false);
const canEditTask = ref(false);
// READ on the task: the list shows at all (M38)
const canRead = ref(false);
// EXECUTE on the task: changes the members' flags (M38)
const canChangeFlags = ref(false);
// members whose flag change is on its way: a second one waits (review of M38)
const pendingFlags = ref(new Set());
// #149: the signed-in user from the auth store (nothing is kept in storage)
const authStore = useAuthStore();
const currentUserId = computed(() => authStore.userId);

const memberToRemove = ref(null);
const showRemoveDialog = ref(false);

const successMessage = ref('');
const errorMessage = ref('');

// Computed Properties
const allMembers = computed(() => {
  return members.value.map((m) => {
    const userData = m.user || m.users || {};
    return {
      user_id: userData.user_id || m.user_id,
      firstname: userData.firstname || 'Unknown',
      lastname: userData.lastname || 'User',
      email: userData.email || '',
      profile_picture: userData.profile_picture || null,
      role: m.role || (m.user_id === props.creatorId ? 'creator' : m.user_id === props.assignedToId ? 'assigned' : 'member'),
      joined_at: m.joined_at,
      flags: m.flags ?? 0,
      // from the task or a role (Admin/Superuser), not from the member row
      fixed_flags: m.fixed_flags === true,
    };
  }).filter(m => m.user_id);
});

// WRITE on the task (M38: the backend gives the creator every flag)
const canManageMembers = computed(() => canEditTask.value === true);

const availableUsers = computed(() => {
  return allUsers.value.filter(
    (u) => !allMembers.value.some((m) => m.user_id === u.user_id)
  );
});

// Methods
// FE3 review: the shared rule for initials
const getInitials = initials;

// the latest load only: an answer for a task shown before is dropped (review of M38)
let loadRun = 0;

const loadMembers = async () => {
  const run = loadRun;
  try {
    loading.value = true;
    const response = await taskMemberStore.fetchMembers(props.taskId);
    if (run !== loadRun) return;
    members.value = response.data;
    emit('members-updated', allMembers.value);
  } catch (error) {
    console.error('Fehler beim Laden der Mitglieder:', error);
    showError(t('members.loadError'));
  } finally {
    loading.value = false;
  }
};

const loadUsers = async () => {
  try {
    const response = await userStore.fetchForSelection();
    const users = response?.data?.data ?? response?.data ?? [];
    allUsers.value = Array.isArray(users) ? users : [];
  } catch (error) {
    console.error('Fehler beim Laden der Benutzer (for-chat), versuche Fallback /users:', error);
    try {
      const fallbackResponse = await userStore.fetchAll();
      const users = fallbackResponse?.data?.data ?? fallbackResponse?.data ?? [];
      allUsers.value = Array.isArray(users) ? users : [];
    } catch (fallbackError) {
      console.error('Fehler beim Laden der Benutzer (Fallback /users):', fallbackError);
      allUsers.value = [];
    }
  }
};

const checkPermissions = async () => {
  try {
    const response = await taskMemberStore.checkPermission(props.taskId);
    canRead.value = response.data.has_read === true;
    canEditTask.value = response.data.has_write;
    canChangeFlags.value = response.data.has_execute === true;
  } catch (error) {
    console.error('Fehler beim Prüfen der Berechtigungen:', error);
    canRead.value = false;
    canEditTask.value = false;
    canChangeFlags.value = false;
  }
};

// the rights first: without READ the list stays hidden and loads nothing
const load = async () => {
  loadRun++;
  members.value = [];
  await checkPermissions();
  if (!canRead.value) return;
  loadMembers();
  if (canEditTask.value) loadUsers();
};

/**
 * T99, decision I4 (M38): EXECUTE on the task changes a member's flags; on an
 * error the checkbox goes back and the reason shows.
 */
const changeFlag = async (member, bit, checkbox) => {
  const next = checkbox.checked ? member.flags | bit : member.flags & ~bit;
  pendingFlags.value = new Set(pendingFlags.value).add(member.user_id);
  try {
    await taskMemberStore.setMemberFlags(props.taskId, member.user_id, next);
    members.value = members.value.map((m) =>
      Number((m.user || m.users || {}).user_id || m.user_id) === Number(member.user_id) ? { ...m, flags: next } : m,
    );
    showSuccess(t('members.flagsChanged', { name: `${member.firstname} ${member.lastname}` }));
  } catch (error) {
    checkbox.checked = !checkbox.checked;
    showError(error?.response?.data?.message || t('members.flagsError'));
  } finally {
    const pending = new Set(pendingFlags.value);
    pending.delete(member.user_id);
    pendingFlags.value = pending;
  }
};

const addMembers = async () => {
  if (!Array.isArray(selectedUserIds.value) || selectedUserIds.value.length === 0) return;

  const userIds = selectedUserIds.value.map((id) => Number(id)).filter((id) => Number.isFinite(id));

  try {
    isAddingMember.value = true;
    const results = await Promise.allSettled(
      userIds.map((userId) =>
        taskMemberStore.addMember(props.taskId, { user_id: userId })
      )
    );

    const successCount = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected');

    if (successCount > 0) {
      showSuccess(t('members.added', successCount));
    }
    if (failed.length > 0) {
      const firstError = failed[0]?.reason?.response?.data?.message;
      showError(firstError || `${failed.length} Mitglied(er) konnten nicht hinzugefügt werden`);
    }

    await loadMembers();
    selectedUserIds.value = [];
  } catch (error) {
    console.error('Fehler beim Hinzufügen der Mitglieder:', error);
    showError(error.response?.data?.message || t('members.addError'));
  } finally {
    isAddingMember.value = false;
  }
};

const openRemoveDialog = (member) => {
  memberToRemove.value = member;
  showRemoveDialog.value = true;
};

const closeRemoveDialog = () => {
  showRemoveDialog.value = false;
  memberToRemove.value = null;
};

const confirmRemove = async () => {
  if (!memberToRemove.value) {
    return;
  }

  try {
    
    await taskMemberStore.removeMember(
      props.taskId,
      memberToRemove.value.user_id
    );
    showSuccess(t('members.removed', { name: memberToRemove.value.firstname }));
    await loadMembers();
    
    // Close the modal
    closeRemoveDialog();
  } catch (error) {
    
    showError(
      error.response?.data?.message || 
      error.response?.data?.error ||
      t('members.removeError')
    );
  }
};

const showSuccess = (message) => {
  successMessage.value = message;
  setTimeout(() => {
    successMessage.value = '';
  }, 3000);
};

const showError = (message) => {
  errorMessage.value = message;
  setTimeout(() => {
    errorMessage.value = '';
  }, 5000);
};

// Lifecycle
onMounted(load);

// Watch
watch(() => props.taskId, load);
</script>

<style scoped>
.task-members-section { display: grid; gap: var(--sp-3); }
.section-title { margin: 0; font-size: var(--fs-md); font-weight: 650; }
.members-loading, .empty-state { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.members-list { margin: 0; padding: 0; list-style: none; }
.member-card { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); padding: var(--sp-2) 0; border-bottom: 1px solid var(--border); }
.member-card:last-child { border-bottom: 0; }
.member-avatar { display: grid; flex: none; place-items: center; width: 32px; height: 32px; overflow: hidden; border-radius: var(--r-full); background: var(--primary); color: var(--text-on-primary); font: 600 var(--fs-xs) var(--font); }
.member-avatar :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.member-info { flex: 1 1 160px; min-width: 0; }
.member-name { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; font-weight: 600; }
.member-email { margin: 0; color: var(--text-muted); font-size: var(--fs-xs); overflow-wrap: anywhere; }
.badge { padding: 1px 6px; border-radius: var(--r-chip); background: var(--bg-subtle); color: var(--text-2); font-size: var(--fs-xs); font-weight: 600; }
.badge-creator { background: var(--primary-subtle); color: var(--primary-text); }
.btn-remove { display: grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-muted); cursor: pointer; }
.btn-remove:hover { background: var(--st-overdue-bg); color: var(--st-overdue); }
.btn-remove svg { width: 16px; height: 16px; }
.add-member-section { display: grid; gap: var(--sp-2); }
.add-member-label { font-weight: 600; font-size: var(--fs-sm); }
.add-member-form { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--sp-2); }
.member-select { flex: 1 1 220px; min-width: 0; padding: var(--sp-1); border: 1px solid var(--border-input); border-radius: var(--r-control); background: var(--bg-sheet); color: var(--text); font: var(--fs-sm) var(--font); }
.btn-add { padding: var(--sp-2) var(--sp-4); border: 0; border-radius: var(--r-control); background: var(--primary); color: var(--text-on-primary); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.btn-add:disabled { opacity: 0.55; cursor: not-allowed; }
.add-member-hint { margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
.toast { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); font-size: var(--fs-sm); }
.toast-success { background: var(--st-done-bg); color: var(--st-done); }
.toast-error { background: var(--st-overdue-bg); color: var(--st-overdue); }
</style>
