<script setup>
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Pencil } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { serverMessage } from '@/utils/serverMessage';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// #147 FE16 (decisions K13, K17): the own first and last name, saved with
// PATCH /users/me; e-mail, username and role stay with the administration
const props = defineProps({
  user: { type: Object, required: true },
  editable: { type: Boolean, default: false },
});
const { t } = useI18n();
const authStore = useAuthStore();

const FIELDS = ['firstname', 'lastname'];
const editing = ref(false);
const saving = ref(false);
const saved = ref(false);
const error = ref('');
const draft = reactive({ firstname: '', lastname: '' });
const errors = reactive({ firstname: '', lastname: '' });

const roleKey = computed(() => String(props.user.role ?? '').toLowerCase());
const roleText = computed(() => (roleKey.value ? t(`role.${roleKey.value}`, props.user.role) : ''));

function edit() {
  for (const key of FIELDS) {
    draft[key] = props.user[key] ?? '';
    errors[key] = '';
  }
  error.value = '';
  saved.value = false;
  editing.value = true;
}

// as the admin form (review M35): only what changed is checked and sent, so
// an unchanged name that predates the rules doesn't block the save
const changes = () =>
  Object.fromEntries(FIELDS.map((key) => [key, draft[key].trim()]).filter(([key, value]) => value !== (props.user[key] ?? '')));

function check(changed) {
  for (const key of FIELDS) errors[key] = '';
  for (const key of FIELDS) {
    if (key in changed && changed[key].length < 3) errors[key] = t('profile.tooShort');
  }
  return FIELDS.every((key) => !errors[key]);
}

async function save() {
  const changed = changes();
  if (!check(changed)) return;
  if (Object.keys(changed).length === 0) {
    editing.value = false;
    return;
  }
  saving.value = true;
  error.value = '';
  try {
    await authStore.updateOwnProfile(changed);
    editing.value = false;
    saved.value = true;
  } catch (e) {
    error.value = serverMessage(e) ?? t('profile.saveError');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UiPanel :title="t('profile.details')" class="ds profile-details">
    <template v-if="editable && !editing" #actions>
      <UiButton size="sm" variant="tonal" @click="edit"><Pencil :size="16" aria-hidden="true" />{{ t('profile.edit') }}</UiButton>
    </template>

    <form v-if="editing" class="profile-details__form" novalidate @submit.prevent="save">
      <div class="profile-details__pair">
        <UiField v-slot="field" id="profile-firstname" :label="t('profile.firstname')" :error="errors.firstname">
          <UiInput :id="field.id" v-model="draft.firstname" name="firstname" autocomplete="given-name" required
            :invalid="field.invalid" :described-by="field.describedBy" />
        </UiField>
        <UiField v-slot="field" id="profile-lastname" :label="t('profile.lastname')" :error="errors.lastname">
          <UiInput :id="field.id" v-model="draft.lastname" name="lastname" autocomplete="family-name" required
            :invalid="field.invalid" :described-by="field.describedBy" />
        </UiField>
      </div>
      <p v-if="error" class="profile-details__error" role="alert">{{ error }}</p>
      <div class="profile-details__actions">
        <UiButton :disabled="saving" @click="editing = false">{{ t('profile.cancel') }}</UiButton>
        <UiButton type="submit" variant="primary" :loading="saving">{{ t('profile.save') }}</UiButton>
      </div>
    </form>

    <dl v-else class="profile-details__list">
      <div><dt>{{ t('profile.firstname') }}</dt><dd>{{ user.firstname || '—' }}</dd></div>
      <div><dt>{{ t('profile.lastname') }}</dt><dd>{{ user.lastname || '—' }}</dd></div>
      <div><dt>{{ t('profile.email') }}</dt><dd>{{ user.email || '—' }}</dd></div>
      <div><dt>{{ t('profile.username') }}</dt><dd>{{ user.username || '—' }}</dd></div>
      <div v-if="roleText"><dt>{{ t('profile.role') }}</dt><dd>{{ roleText }}</dd></div>
    </dl>

    <p v-if="!editing" class="profile-details__hint">{{ t('profile.adminHint') }}</p>
    <p v-if="saved" class="profile-details__saved" role="status">{{ t('profile.saved') }}</p>
  </UiPanel>
</template>

<style scoped>
.profile-details__list { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--sp-4) var(--sp-5); margin: 0; }
.profile-details__list dt { margin-bottom: 2px; font-size: var(--fs-xs); font-weight: 600; color: var(--text-muted); }
.profile-details__list dd { margin: 0; overflow-wrap: anywhere; color: var(--text); }
.profile-details__form { display: grid; gap: var(--sp-4); }
.profile-details__pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--sp-4); }
.profile-details__actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--sp-2); }
.profile-details__hint { margin: var(--sp-4) 0 0; font-size: var(--fs-sm); color: var(--text-muted); }
.profile-details__saved { margin: var(--sp-2) 0 0; font-size: var(--fs-sm); font-weight: 600; color: var(--st-done); }
.profile-details__error { margin: 0; font-size: var(--fs-sm); color: var(--st-overdue); }
</style>
