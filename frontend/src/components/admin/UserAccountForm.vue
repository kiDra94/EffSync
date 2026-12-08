<script setup>
import { reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAdminStore } from '@/stores/entities/adminStore';
import { serverMessage } from '@/utils/serverMessage';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiPasswordInput from '@/components/ui/UiPasswordInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// T75, UC-30, decision Q17 (M35): an admin creates an account or edits its
// names and e-mail; the password is set only at creation (the user changes
// it in the profile, T47). #147 FE15: a UiDialog in both languages
const props = defineProps({
  user: { type: Object, default: null },
});
const emit = defineEmits(['saved', 'cancel']);
const { t } = useI18n();
const adminStore = useAdminStore();
const isNew = !props.user;
const fields = reactive({
  firstname: props.user?.firstname ?? '',
  lastname: props.user?.lastname ?? '',
  username: props.user?.username ?? '',
  email: props.user?.email ?? '',
  ...(isNew ? { password: '' } : {}),
});
const saving = ref(false);
const error = ref('');

// review M35: only what changed, so an unchanged field that predates the
// rules (e.g. a seeded username shorter than 7) doesn't block the edit
const changes = () =>
  Object.fromEntries(Object.entries(fields).filter(([key, value]) => value !== (props.user[key] ?? '')));

async function save() {
  if (!isNew && Object.keys(changes()).length === 0) {
    emit('cancel');
    return;
  }
  saving.value = true;
  error.value = '';
  try {
    const saved = isNew ? await adminStore.createUser({ ...fields }) : await adminStore.updateUser(props.user.user_id, changes());
    emit('saved', saved);
  } catch (e) {
    error.value = serverMessage(e) ?? t('admin.saveError');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UiDialog :open="true" :title="isNew ? t('admin.newAccount') : t('admin.editAccount')" :close-on-backdrop="false" keep-on-field-escape
    @update:open="emit('cancel')">
    <form id="account-form" class="account-form" @submit.prevent="save">
      <div class="account-form__pair">
        <UiField v-slot="field" id="account-firstname" :label="t('admin.firstname')">
          <UiInput :id="field.id" v-model="fields.firstname" name="firstname" required minlength="3" />
        </UiField>
        <UiField v-slot="field" id="account-lastname" :label="t('admin.lastname')">
          <UiInput :id="field.id" v-model="fields.lastname" name="lastname" required minlength="3" />
        </UiField>
      </div>
      <UiField v-slot="field" id="account-username" :label="t('admin.username')" :help="t('admin.usernameHint')">
        <UiInput :id="field.id" v-model="fields.username" name="username" required minlength="7" maxlength="32" :described-by="field.describedBy" />
      </UiField>
      <UiField v-slot="field" id="account-email" :label="t('admin.email')">
        <UiInput :id="field.id" v-model="fields.email" name="email" type="email" required />
      </UiField>
      <UiField v-if="isNew" v-slot="field" id="account-password" :label="t('admin.password')" :help="t('admin.passwordHint')">
        <UiPasswordInput :id="field.id" v-model="fields.password" name="password" required minlength="7" maxlength="32"
          autocomplete="new-password" :described-by="field.describedBy" />
      </UiField>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    </form>
    <template #footer>
      <UiButton class="btn-cancel" @click="emit('cancel')">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="account-form" variant="primary" class="btn-add" :loading="saving">{{ isNew ? t('form.create') : t('form.save') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.account-form { display: grid; gap: var(--sp-4); }
.account-form__pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-3); }
.form-error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
@media (max-width: 480px) { .account-form__pair { grid-template-columns: minmax(0, 1fr); } }
</style>
