<script setup>
import { ref } from 'vue';
import { roleLabel } from '@/utils/roles';
import { useI18n } from 'vue-i18n';
import { X } from '@lucide/vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import './admin-panel.css';
import '@/components/ui/ui-control.css';

// UC-31: the selected user's roles (Definition of done: out of AdminView). #147 FE15
const CRITICAL_ROLES = ['Superuser', 'Admin'];

const props = defineProps({
  user: { type: Object, required: true },
  // the roles that can be assigned
  roles: { type: Array, required: true },
  // all users, for the last-holder rule
  users: { type: Array, required: true },
  busy: { type: Boolean, default: false },
  // AdminView's add: resolves to true once the role is assigned
  onAdd: { type: Function, required: true },
});
const emit = defineEmits(['remove']);
const { t } = useI18n();

const newRoleId = ref('');

// the last Superuser or Admin keeps the role (the backend refuses it too)
const canRemove = (role) =>
  !CRITICAL_ROLES.includes(role.roles?.name) ||
  props.users.filter((u) => u.user_roles?.some((ur) => ur.role_id === role.role_id)).length > 1;

// the choice stays until the role is assigned, for a retry after an error
async function add() {
  if (!newRoleId.value) return;
  if (await props.onAdd(Number(newRoleId.value))) newRoleId.value = '';
}
</script>

<template>
  <section class="admin-card">
    <h3>{{ t('admin.rolesTitle', { n: user.user_roles?.length || 0 }) }}</h3>
    <ul v-if="user.user_roles?.length" class="admin-card__list">
      <li v-for="role in user.user_roles" :key="role.role_id" class="admin-card__item">
        <span class="role-text">
          <span class="role-name">{{ roleLabel(t, role.roles?.name) }}</span>
          <small v-if="!canRemove(role)" class="role-hint">{{ t('admin.lastHolder', { name: roleLabel(t, role.roles?.name) }) }}</small>
        </span>
        <button type="button" class="admin-card__remove btn-remove" :disabled="busy || !canRemove(role)"
          :title="canRemove(role) ? t('admin.removeRole', { name: roleLabel(t, role.roles?.name) }) : t('admin.lastHolder', { name: roleLabel(t, role.roles?.name) })"
          :aria-label="t('admin.removeRole', { name: roleLabel(t, role.roles?.name) })" @click="emit('remove', role.role_id)"><X aria-hidden="true" /></button>
      </li>
    </ul>
    <p v-else class="admin-card__muted no-items">{{ t('admin.noRoles') }}</p>

    <div class="admin-card__add">
      <div class="admin-card__row">
        <UiField v-slot="field" id="role-select" :label="t('admin.addRoleLabel')">
          <select :id="field.id" v-model="newRoleId" class="ui-control">
            <option value="">{{ t('admin.pickRole') }}</option>
            <option v-for="role in roles" :key="role.role_id" :value="role.role_id">{{ roleLabel(t, role.name) }}</option>
          </select>
        </UiField>
        <UiButton class="btn-add" :disabled="!newRoleId || busy" @click="add">{{ t('admin.addRole') }}</UiButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.admin-card__row > .btn-add { flex: 0 0 auto; }
.role-text { display: grid; min-width: 0; }
.role-hint { color: var(--text-muted); font-size: var(--fs-xs); }
</style>
