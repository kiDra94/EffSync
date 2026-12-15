<script setup>
import { computed, onMounted, ref } from 'vue';
import { roleLabel } from '@/utils/roles';
import { useI18n } from 'vue-i18n';
import { Plus, Search, UserRound } from '@lucide/vue';
import { useAdminStore } from '@/stores/entities/adminStore';
import { useAuthStore } from '@/stores/authStore.js';
import { serverMessage, messageText } from '@/utils/serverMessage';
import { personName } from '@/components/documents/documentFiles';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import UiTabs from '@/components/ui/UiTabs.vue';
import UserAccountForm from '@/components/admin/UserAccountForm.vue';
import SystemConfiguration from '@/components/admin/SystemConfiguration.vue';
import UserAccountCard from '@/components/admin/UserAccountCard.vue';
import UserRolesCard from '@/components/admin/UserRolesCard.vue';
import UserPermissionsCard from '@/components/admin/UserPermissionsCard.vue';
import '@/components/ui/ui-control.css';

// The administration (UC-30, UC-31, UC-40; T75, T76, T77; M35): accounts
// (decision Q17), each user's roles and time-limited permissions, and for the
// Superuser the system configuration. #147 FE15: tabs Konten, Rollen &
// Rechte, Systemkonfiguration; the user list next to the chosen user.
// M25 (Q19): data through the store.
const { t } = useI18n();
const adminStore = useAdminStore();
const authStore = useAuthStore();

const users = ref([]);
const roles = ref([]);
const permissions = ref([]);
// the roles or permissions could not be loaded (the system configuration says so)
const configLoadFailed = ref(false);
const selectedUserId = ref(null);
const loading = ref(true);
const loadFailed = ref(false);
// { key } or { text } (messageText), so they follow a language switch (FE15 review)
const actionError = ref(null);
const accountError = ref(null);
// #179 (finding 2): what worked, e.g. a 2FA reset
const accountNotice = ref(null);
const failed = (error, key) => (serverMessage(error) ? { text: serverMessage(error) } : { key });
const adding = ref(false);
const removing = ref(false);
const query = ref('');
const accountForm = ref(null);
let formKey = 0;

// any of the user's roles, not only the first one the token names (review M35)
const myRoles = ref([]);
const isSuperuser = computed(() => myRoles.value.includes('Superuser'));
const tab = ref('accounts');
const tabs = computed(() => [
  { id: 'accounts', label: t('admin.tab.accounts') },
  { id: 'access', label: t('admin.tab.access') },
  ...(isSuperuser.value ? [{ id: 'system', label: t('admin.tab.system') }] : []),
]);

const selectedUser = computed(() => users.value.find((u) => u.user_id === selectedUserId.value) ?? null);
const shown = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? users.value.filter((u) => personName(u).toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)) : users.value;
});

async function loadUsers() {
  loading.value = true;
  loadFailed.value = false;
  try {
    users.value = await adminStore.fetchUsers();
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}
// the choices for the cards and, loaded once, the system configuration's
// data (#147 follow-up); apart from the user list, so the system tab works
// when only the users fail (follow-up review)
async function loadRolesAndPermissions() {
  configLoadFailed.value = false;
  const markConfigFailed = () => { configLoadFailed.value = true; return []; };
  [roles.value, permissions.value] = await Promise.all([
    adminStore.fetchRoles().catch(markConfigFailed),
    adminStore.fetchPermissions().catch(markConfigFailed),
  ]);
}
const load = () => Promise.all([loadUsers(), loadRolesAndPermissions()]);
// the list again after a change; a selected user that's gone is cleared
async function refreshUsers() {
  users.value = await adminStore.fetchUsers();
  if (!selectedUser.value) selectedUserId.value = null;
}

function select(user) {
  selectedUserId.value = user.user_id;
  accountError.value = null;
  actionError.value = null;
  accountNotice.value = null;
}
function openAccountForm(user) {
  accountError.value = null;
  accountNotice.value = null;
  accountForm.value = { user, key: ++formKey };
}
async function onAccountSaved(saved) {
  accountForm.value = null;
  if (saved?.user_id) selectedUserId.value = saved.user_id;
  await refreshUsers().catch(() => { accountError.value = { key: 'admin.reloadError' }; });
}

// #179 (finding 2, D6): the person signs in with the password alone and
// can set 2FA up again; same right as the route (manage_users)
async function resetSelectedTwoFactor() {
  const user = selectedUser.value;
  removing.value = true;
  accountError.value = null;
  accountNotice.value = null;
  try {
    await adminStore.resetTwoFactor(user.user_id);
  } catch (error) {
    accountError.value = failed(error, 'admin.resetTwoFactorError');
    return;
  } finally {
    removing.value = false;
  }
  accountNotice.value = { key: 'admin.resetTwoFactorDone', params: { name: personName(user) } };
  await refreshUsers().catch(() => { accountError.value = { key: 'admin.reloadError' }; });
}

// UC-30, M14: the content moves to the ghost user
async function deleteSelectedUser() {
  removing.value = true;
  accountError.value = null;
  try {
    await adminStore.deleteUser(selectedUser.value.user_id);
  } catch (error) {
    accountError.value = failed(error, 'admin.deleteError');
    return;
  } finally {
    removing.value = false;
  }
  selectedUserId.value = null;
  // review M35: the deletion stands; only the list may be out of date
  await refreshUsers().catch(() => { accountError.value = { key: 'admin.deletedReloadError' }; });
}

// the cards hand over what to change; true once it's done (the card then clears its form)
// a change that worked stays a success when only the reload fails (FE15 review)
async function change(work, fallbackKey, flag) {
  flag.value = true;
  actionError.value = null;
  try {
    await work();
  } catch (error) {
    actionError.value = failed(error, fallbackKey);
    return false;
  } finally {
    flag.value = false;
  }
  await refreshUsers().catch(() => { actionError.value = { key: 'admin.reloadError' }; });
  return true;
}
const addRole = (roleId) => change(() => adminStore.assignRole(selectedUserId.value, roleId), 'admin.roleAddError', adding);
const removeRole = (roleId) => change(() => adminStore.removeRole(selectedUserId.value, roleId), 'admin.roleRemoveError', removing);
const addPermission = ({ permissionId, validFrom, validTo }) =>
  change(() => adminStore.assignPermission(selectedUserId.value, permissionId, validFrom, validTo), 'admin.permissionAddError', adding);
const removePermission = (permissionId) => change(() => adminStore.removePermission(selectedUserId.value, permissionId), 'admin.permissionRemoveError', removing);

onMounted(() => {
  load();
  adminStore.fetchMyRoles().then((names) => { myRoles.value = names; }, () => {});
});
</script>

<template>
  <div class="admin">
    <header class="admin__head">
      <div>
        <h1>{{ t('admin.title') }}</h1>
        <p class="admin__sub">{{ t('admin.sub') }}</p>
      </div>
      <UiButton v-if="tab === 'accounts'" variant="primary" class="btn-new-user" @click="openAccountForm(null)"><template #icon><Plus aria-hidden="true" /></template>{{ t('admin.newAccount') }}</UiButton>
    </header>

    <UiTabs v-model="tab" :tabs="tabs" :label="t('admin.sections')" id-prefix="admin" />

    <section id="admin-panel" class="admin__panel" role="tabpanel" :aria-labelledby="`admin-tab-${tab}`">
      <!-- kept alive: a look at another tab keeps the unsaved flags (FE15 review) -->
      <KeepAlive><SystemConfiguration v-if="tab === 'system'" v-model:roles="roles" v-model:permissions="permissions"
        :load-failed="configLoadFailed" @retry="loadRolesAndPermissions" /></KeepAlive>
      <p v-if="tab !== 'system' && loading" class="admin__state" role="status">{{ t('admin.loading') }}</p>
      <div v-else-if="tab !== 'system' && loadFailed" class="admin__error" role="alert">
        <span>{{ t('admin.loadError') }}</span>
        <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
      </div>
      <!-- above the list: after a deletion the person's detail is gone -->
      <p v-if="accountError && tab !== 'system'" class="account-error" role="alert">{{ messageText(accountError, t) }}</p>
      <p v-else-if="accountNotice && tab !== 'system'" class="account-notice" role="status">{{ t(accountNotice.key, accountNotice.params) }}</p>
      <div v-if="!loading && !loadFailed && tab !== 'system'" class="admin__layout">
        <aside class="users-section" :aria-label="t('admin.users')">
          <label class="admin__search">
            <Search aria-hidden="true" />
            <span class="visually-hidden">{{ t('admin.search') }}</span>
            <input v-model="query" type="search" class="ui-control" :placeholder="t('admin.search')" />
          </label>
          <p v-if="query" class="admin__count num" role="status">{{ t('admin.hits', { n: shown.length }, shown.length) }}</p>
          <ul class="users-list">
            <li v-for="user in shown" :key="user.user_id">
              <button type="button" class="user-card" :class="{ 'is-active': selectedUserId === user.user_id }" :aria-pressed="selectedUserId === user.user_id ? 'true' : 'false'" @click="select(user)">
                <UiAvatar :name="personName(user) || user.email" size="sm" aria-hidden="true" />
                <span class="user-card__text">
                  <span class="user-card__name">{{ personName(user) }}</span>
                  <span class="user-card__mail">{{ user.email }}</span>
                  <span class="user-card__roles">{{ (user.user_roles ?? []).map((r) => roleLabel(t, r.roles?.name)).filter(Boolean).join(', ') || t('admin.noRoles') }}</span>
                </span>
              </button>
            </li>
          </ul>
        </aside>

        <div v-if="selectedUser" class="details-section">
          <h2>{{ personName(selectedUser) }}</h2>
          <p v-if="actionError" class="admin__error" role="alert">{{ messageText(actionError, t) }}</p>
          <!-- keyed by the user: a half-filled form doesn't carry over to the next one -->
          <UserAccountCard v-if="tab === 'accounts'" :key="'account-' + selectedUser.user_id" :user="selectedUser"
            :can-delete="selectedUser.user_id !== authStore.userId" :can-reset-two-factor="selectedUser.user_id !== authStore.userId"
            :busy="removing" @edit="openAccountForm(selectedUser)" @delete="deleteSelectedUser" @reset-two-factor="resetSelectedTwoFactor" />
          <template v-else>
            <UserRolesCard :key="'roles-' + selectedUser.user_id" :user="selectedUser" :roles="roles" :users="users" :busy="adding || removing"
              :on-add="addRole" @remove="removeRole" />
            <UserPermissionsCard :key="'permissions-' + selectedUser.user_id" :user="selectedUser" :permissions="permissions" :busy="adding || removing"
              :on-add="addPermission" @remove="removePermission" />
          </template>
        </div>
        <UiEmptyState v-else class="admin__pick" :icon="UserRound" :title="t('admin.pickTitle')" :text="tab === 'accounts' ? t('admin.pickAccounts') : t('admin.pickAccess')" />
      </div>
    </section>

    <UserAccountForm v-if="accountForm" :key="accountForm.key" :user="accountForm.user" @saved="onAccountSaved" @cancel="accountForm = null" />
  </div>
</template>

<style scoped>
.admin { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.admin__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.admin__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.admin__sub { margin: 2px 0 0; color: var(--text-muted); }
.admin__panel { display: grid; gap: var(--sp-3); min-width: 0; }
.admin__state { margin: 0; color: var(--text-muted); }
.account-notice { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-done-bg); color: var(--st-done); font-weight: 600; }
.admin__error, .account-error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.admin__layout { display: grid; grid-template-columns: minmax(0, 320px) minmax(0, 1fr); gap: var(--sp-4); align-items: start; }
.users-section { display: grid; gap: var(--sp-2); padding: var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.admin__search { position: relative; display: block; }
.admin__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.admin__search input { padding-left: 36px; }
.admin__count { margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
.users-list { display: grid; gap: 2px; max-height: 620px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.user-card { display: flex; align-items: center; gap: var(--sp-3); width: 100%; padding: var(--sp-2); border: 0; border-radius: var(--r-control); background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.user-card:hover { background: var(--bg-hover); }
.user-card.is-active { background: var(--primary-subtle); }
.user-card:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.user-card__text { display: grid; min-width: 0; }
.user-card__name { font-weight: 650; }
.user-card__mail, .user-card__roles { overflow: hidden; color: var(--text-muted); font-size: var(--fs-xs); text-overflow: ellipsis; white-space: nowrap; }
.details-section { display: grid; gap: var(--sp-3); min-width: 0; }
.details-section h2 { margin: 0; font-size: var(--fs-xl); font-weight: 650; }
.admin__pick { border: 1px dashed var(--border-strong); border-radius: var(--r-card); }
@media (max-width: 900px) { .admin__layout { grid-template-columns: minmax(0, 1fr); } .users-list { max-height: 320px; } }
</style>
