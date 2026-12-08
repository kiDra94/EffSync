<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from '@lucide/vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import { validityText } from '@/utils/validity';
import { permissionLabel } from '@/utils/permissions';
import './admin-panel.css';
import '@/components/ui/ui-control.css';

// the selected user's direct permissions, each with an optional validity
// "Gültig ab" and "Gültig bis" (T76; Definition of done: out of AdminView). #147 FE15
const props = defineProps({
  user: { type: Object, required: true },
  // the permissions that can be granted
  permissions: { type: Array, required: true },
  busy: { type: Boolean, default: false },
  // AdminView's add: resolves to true once the permission is granted
  onAdd: { type: Function, required: true },
});
const emit = defineEmits(['remove']);
const { t, locale } = useI18n();

const newPermissionId = ref('');
const validFrom = ref('');
const validTo = ref('');
const rangeError = ref('');

const range = (perm) => validityText(perm, t, locale.value);

// the entries stay until the permission is granted, for a retry after an error
async function add() {
  if (!newPermissionId.value) return;
  // the backend counts "bis" up to the start of that day, so the end must lie after the start (FE15 review)
  rangeError.value = validFrom.value && validTo.value && validTo.value <= validFrom.value ? t('schedules.endBeforeStart') : '';
  if (rangeError.value) return;
  const added = await props.onAdd({
    permissionId: Number(newPermissionId.value),
    validFrom: validFrom.value || null,
    validTo: validTo.value || null,
  });
  if (!added) return;
  newPermissionId.value = '';
  validFrom.value = '';
  validTo.value = '';
}
</script>

<template>
  <section class="admin-card">
    <h3>{{ t('admin.permissionsTitle', { n: user.user_permissions?.length || 0 }) }}</h3>
    <ul v-if="user.user_permissions?.length" class="admin-card__list">
      <li v-for="perm in user.user_permissions" :key="perm.user_permission_id" class="admin-card__item">
        <span class="permission-info">
          <span class="permission-name">{{ permissionLabel(perm.permissions) }}</span>
          <small v-if="perm.permissions?.description" class="permission-code">{{ perm.permissions.name }}</small>
          <span class="permission-dates num">{{ range(perm) }}</span>
        </span>
        <button type="button" class="admin-card__remove btn-remove" :disabled="busy" :title="t('admin.removePermission', { name: permissionLabel(perm.permissions) })"
          :aria-label="t('admin.removePermission', { name: permissionLabel(perm.permissions) })" @click="emit('remove', perm.permissions?.permission_id)"><X aria-hidden="true" /></button>
      </li>
    </ul>
    <p v-else class="admin-card__muted no-items">{{ t('admin.noPermissions') }}</p>

    <div class="admin-card__add">
      <UiField v-slot="field" id="permission-select" :label="t('admin.addPermissionLabel')">
        <select :id="field.id" v-model="newPermissionId" class="ui-control">
          <option value="">{{ t('admin.pickPermission') }}</option>
          <option v-for="perm in permissions" :key="perm.permission_id" :value="perm.permission_id">{{ perm.description ? `${perm.description} (${perm.name})` : perm.name }}</option>
        </select>
      </UiField>
      <div class="admin-card__row">
        <UiField v-slot="field" id="valid-from" :label="t('admin.validFrom')">
          <UiInput :id="field.id" v-model="validFrom" type="date" @input="rangeError = ''" />
        </UiField>
        <UiField v-slot="field" id="valid-to" :label="t('admin.validTo')" :help="rangeError ? '' : t('admin.validToHint')" :error="rangeError">
          <UiInput :id="field.id" v-model="validTo" type="date" :invalid="field.invalid" :described-by="field.describedBy" @input="rangeError = ''" />
        </UiField>
      </div>
      <UiButton class="btn-add" :disabled="!newPermissionId || busy" @click="add">{{ t('admin.addPermission') }}</UiButton>
    </div>
  </section>
</template>

<style scoped>
.permission-info { display: grid; min-width: 0; }
.permission-name { font-weight: 600; overflow-wrap: anywhere; }
.permission-code { display: block; font-family: ui-monospace, monospace; font-size: var(--fs-xs); color: var(--text-muted); overflow-wrap: anywhere; }
.permission-dates { color: var(--text-muted); font-size: var(--fs-xs); }
.btn-add { justify-self: start; }
</style>
