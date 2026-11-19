<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { serverMessage } from '@/utils/serverMessage';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import '@/components/ui/ui-control.css';
import './admin-panel.css';
import { useAdminStore } from '@/stores/entities/adminStore';

// T77, UC-40, decisions Q18, I2, I3 (M35): which permissions each role has,
// and each permission's R/W/X flags. The flags belong to the permission, so
// a change applies to every role; the role's users have the change at once.
// #147 FE15: both languages; the flags' names written out for check:i18n
const { t } = useI18n();
const FLAGS = computed(() => [
  { bit: 4, label: 'R', title: t('admin.flag.read') },
  { bit: 2, label: 'W', title: t('admin.flag.write') },
  { bit: 1, label: 'X', title: t('admin.flag.execute') },
]);

const adminStore = useAdminStore();
const roles = ref([]);
const permissions = ref([]);
const roleId = ref('');
// permission_id → { assigned, flags } for the chosen role
const draft = ref({});
const saving = ref(false);
const error = ref('');
const message = ref('');

const role = computed(() => roles.value.find((r) => r.role_id === Number(roleId.value)) ?? null);

function pick() {
  error.value = '';
  message.value = '';
  const assigned = new Set((role.value?.roles_permissions ?? []).map((rp) => rp.permissions.permission_id));
  draft.value = Object.fromEntries(
    permissions.value.map((p) => [p.permission_id, { assigned: assigned.has(p.permission_id), flags: p.flags }]),
  );
}

function setFlag(permissionId, bit, on) {
  const entry = draft.value[permissionId];
  entry.flags = on ? entry.flags | bit : entry.flags & ~bit;
}

async function save() {
  if (!role.value) return;
  saving.value = true;
  error.value = '';
  message.value = '';
  // flags only where they changed: a screen opened earlier doesn't undo
  // another change to a permission's flags (review M35)
  const entries = permissions.value
    .filter((p) => draft.value[p.permission_id].assigned)
    .map((p) => {
      const flags = draft.value[p.permission_id].flags;
      return flags === p.flags ? { permission_id: p.permission_id } : { permission_id: p.permission_id, flags };
    });
  try {
    const saved = await adminStore.setRolePermissions(role.value.role_id, entries);
    // the flags are the permission's, for every role (decision I2)
    for (const { permission_id, flags } of entries) {
      const permission = permissions.value.find((p) => p.permission_id === permission_id);
      if (permission && flags !== undefined) permission.flags = flags;
    }
    roles.value = roles.value.map((r) => (r.role_id === saved.role_id ? saved : r));
    message.value = t('admin.configSaved', { name: saved.name });
  } catch (e) {
    error.value = serverMessage(e) ?? t('admin.configError');
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  try {
    [roles.value, permissions.value] = await Promise.all([adminStore.fetchRoles(), adminStore.fetchPermissions()]);
  } catch {
    error.value = t('admin.configLoadError');
  }
});
</script>

<template>
  <section class="system-config admin-card">
    <h3>{{ t('admin.tab.system') }}</h3>
    <p class="admin-card__muted">{{ t('admin.configHint') }}</p>
    <UiField v-slot="field" id="config-role" :label="t('admin.role')" class="system-config__role">
      <select :id="field.id" v-model="roleId" name="role" class="ui-control" @change="pick">
        <option value="" disabled>{{ t('admin.pickRole') }}</option>
        <option v-for="r in roles" :key="r.role_id" :value="String(r.role_id)">{{ r.name }}</option>
      </select>
    </UiField>

    <p v-if="error" class="config-error" role="alert">{{ error }}</p>
    <p v-if="message" class="config-message" role="status">{{ message }}</p>

    <form v-if="role" class="system-config__form" @submit.prevent="save">
      <div class="system-config__scroll">
        <table class="config-table">
          <thead>
            <tr>
              <th scope="col">{{ t('admin.permission') }}</th>
              <th scope="col">{{ t('admin.assigned') }}</th>
              <th v-for="flag in FLAGS" :key="flag.bit" scope="col" :title="flag.title"><abbr :title="flag.title">{{ flag.label }}</abbr></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in permissions" :key="p.permission_id" :data-permission="p.name">
              <td class="config-table__name">{{ p.name }}</td>
              <td><input v-model="draft[p.permission_id].assigned" type="checkbox" name="assigned" :aria-label="t('admin.assignedNamed', { name: p.name })" /></td>
              <td v-for="flag in FLAGS" :key="flag.bit">
                <input type="checkbox" name="flag" :aria-label="`${p.name} ${flag.title}`"
                  :checked="(draft[p.permission_id].flags & flag.bit) !== 0"
                  :disabled="!draft[p.permission_id].assigned"
                  @change="setFlag(p.permission_id, flag.bit, $event.target.checked)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <UiButton type="submit" variant="primary" class="btn-add" :loading="saving">{{ t('form.save') }}</UiButton>
    </form>
  </section>
</template>

<style scoped>
.system-config__role { max-width: 320px; }
.config-error { margin: 0; color: var(--st-overdue); font-weight: 600; }
.config-message { margin: 0; color: var(--st-done); font-weight: 600; }
.system-config__form { display: grid; gap: var(--sp-3); justify-items: start; }
.system-config__scroll { width: 100%; max-height: 520px; overflow: auto; border: 1px solid var(--border); border-radius: var(--r-control); }
.config-table { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
.config-table th { position: sticky; top: 0; padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--border); background: var(--bg-subtle); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; text-align: left; }
.config-table abbr { text-decoration: none; }
.config-table td { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--border); }
.config-table tbody tr:last-child td { border-bottom: 0; }
.config-table__name { font-family: var(--font-mono, monospace); font-size: var(--fs-xs); }
.config-table input { width: 18px; height: 18px; accent-color: var(--primary); }
/* phones: narrower cells, names may wrap, so R, W and X stay in sight */
@media (max-width: 600px) {
  .config-table th, .config-table td { padding: 6px; }
  .config-table__name { word-break: break-all; }
}
</style>
