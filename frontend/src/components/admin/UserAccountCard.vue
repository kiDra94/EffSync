<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { KeyRound, Pencil, Trash2, UserRound } from '@lucide/vue';
import UiButton from '@/components/ui/UiButton.vue';
import { personName } from '@/components/documents/documentFiles';
import './admin-panel.css';

// the selected user's account: edit it, or delete it after a confirmation
// (T75, decision Q17, M35; Definition of done: out of AdminView). #147 FE15;
// #153 (decision D1): or open the person's read-only profile (K14);
// #179 (finding 2, D6): or reset a lost 2FA, after a question
const props = defineProps({
  user: { type: Object, required: true },
  // not the own account
  canDelete: { type: Boolean, default: false },
  // not the own account (that one turns 2FA off in the profile)
  canResetTwoFactor: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
});
const emit = defineEmits(['edit', 'delete', 'reset-two-factor']);
const { t } = useI18n();
const router = useRouter();
const openProfile = () => router.push({ name: 'UserProfile', params: { id: props.user.user_id } });

// AdminView keys the card by the user, so this starts closed for each one
const confirming = ref(false);
const confirmingTwoFactor = ref(false);
function resetTwoFactor() {
  confirmingTwoFactor.value = false;
  emit('reset-two-factor');
}
</script>

<template>
  <section class="admin-card">
    <h3>{{ t('admin.account') }}</h3>
    <dl class="account-facts">
      <div><dt>{{ t('admin.username') }}</dt><dd>{{ user.username }}</dd></div>
      <div><dt>{{ t('admin.email') }}</dt><dd>{{ user.email }}</dd></div>
      <div><dt>{{ t('admin.twoFactor') }}</dt><dd>{{ t(user.two_factor_enabled ? 'admin.twoFactorOn' : 'admin.twoFactorOff') }}</dd></div>
    </dl>
    <div class="account-buttons">
      <UiButton class="btn-view-profile" @click="openProfile"><template #icon><UserRound aria-hidden="true" /></template>{{ t('admin.viewProfile') }}</UiButton>
      <UiButton class="btn-edit-user" @click="emit('edit')"><template #icon><Pencil aria-hidden="true" /></template>{{ t('admin.editAccount') }}</UiButton>
      <UiButton v-if="canResetTwoFactor && user.two_factor_enabled" class="btn-reset-two-factor" :disabled="busy" @click="confirmingTwoFactor = true"><template #icon><KeyRound aria-hidden="true" /></template>{{ t('admin.resetTwoFactor') }}</UiButton>
      <UiButton v-if="canDelete" variant="danger" class="btn-delete-user" @click="confirming = true"><template #icon><Trash2 aria-hidden="true" /></template>{{ t('admin.deleteAccount') }}</UiButton>
    </div>
    <div v-if="confirmingTwoFactor" class="two-factor-confirm" role="alertdialog" aria-labelledby="two-factor-confirm-text">
      <p id="two-factor-confirm-text">{{ t('admin.resetTwoFactorQuestion', { name: personName(user) }) }}</p>
      <div class="account-buttons">
        <UiButton class="btn-cancel-two-factor" :disabled="busy" @click="confirmingTwoFactor = false">{{ t('form.cancel') }}</UiButton>
        <UiButton variant="primary" class="btn-confirm-two-factor" :loading="busy" @click="resetTwoFactor">{{ t('admin.resetTwoFactor') }}</UiButton>
      </div>
    </div>
    <div v-if="confirming" class="delete-confirm" role="alertdialog" aria-labelledby="delete-confirm-text">
      <p id="delete-confirm-text">{{ t('admin.deleteQuestion', { name: personName(user) }) }}</p>
      <div class="account-buttons">
        <UiButton class="btn-cancel-delete" :disabled="busy" @click="confirming = false">{{ t('form.cancel') }}</UiButton>
        <UiButton variant="danger" class="btn-confirm-delete" :loading="busy" @click="emit('delete')">{{ t('admin.deleteForGood') }}</UiButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.account-facts { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--sp-3); margin: 0; }
.account-facts dt { color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.account-facts dd { margin: 2px 0 0; overflow-wrap: anywhere; }
.account-buttons { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.delete-confirm { display: grid; gap: var(--sp-3); padding: var(--sp-3); border: 1px solid var(--st-overdue); border-radius: var(--r-control); background: var(--st-overdue-bg); }
.delete-confirm p, .two-factor-confirm p { margin: 0; color: var(--text); }
.two-factor-confirm { display: grid; gap: var(--sp-3); padding: var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-control); background: var(--bg-subtle); }
</style>
