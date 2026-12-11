<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Monitor, Smartphone } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { intlLocale } from '@/i18n';
import { notificationTime } from '@/utils/notifications';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';

// #165 (G7): the own active sessions with their device (browser and system,
// no IP). The current one is "Dieses Gerät" without a button: signing out
// here stays the logout in the menu (SESSIONS_GOALS.md D4). Every other one
// can be signed out after a confirmation.
const { t, locale } = useI18n();
const authStore = useAuthStore();

const sessions = ref([]);
const loading = ref(true);
const loadFailed = ref(false);
const asking = ref(null); // the session the dialog asks about
const revoking = ref(false);
const revokeFailed = ref(false);
const done = ref('');
const now = ref(Date.now());

// this device first, then the latest use
const ordered = computed(() =>
  [...sessions.value].sort((a, b) => Number(b.current) - Number(a.current) || new Date(b.last_used_at) - new Date(a.last_used_at)),
);

const deviceName = (session) => session.device || t('sessions.unknownDevice');
const MOBILE = /\b(iOS|Android)\b/;
const iconOf = (session) => (MOBILE.test(session.device ?? '') ? Smartphone : Monitor);
const startedAt = (session) =>
  new Intl.DateTimeFormat(intlLocale(locale.value), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    .format(new Date(session.created_at));
const lastUse = (session) => notificationTime(session.last_used_at, now.value, locale.value);

async function load() {
  loading.value = true;
  loadFailed.value = false;
  try {
    sessions.value = await authStore.listSessions();
    now.value = Date.now();
  } catch (error) {
    console.error('Fehler beim Laden der Sitzungen:', error);
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(load);

function ask(session) {
  asking.value = session;
  revokeFailed.value = false;
  done.value = '';
}

function close() {
  if (!revoking.value) asking.value = null;
}


async function revoke() {
  const session = asking.value;
  revoking.value = true;
  revokeFailed.value = false;
  try {
    await authStore.revokeSession(session.id);
    sessions.value = sessions.value.filter((s) => s.id !== session.id);
    asking.value = null;
    done.value = t('sessions.revoked', { device: deviceName(session) });
  } catch (error) {
    if (error?.response?.status === 404) {
      // no active session with this id any more (signed out elsewhere or
      // expired): the list shows what the server has now, no success claimed
      asking.value = null;
      await load();
      done.value = t('sessions.gone');
    } else {
      revokeFailed.value = true;
    }
  } finally {
    revoking.value = false;
  }
}
</script>

<template>
  <UiPanel :title="t('sessions.title')" class="sessions">
    <p class="sessions__intro">{{ t('sessions.intro') }}</p>
    <p v-if="loading" class="sessions__state" role="status">{{ t('sessions.loading') }}</p>
    <div v-else-if="loadFailed" class="sessions__failed" role="alert">
      <span>{{ t('sessions.loadError') }}</span>
      <UiButton size="sm" @click="load">{{ t('common.retry') }}</UiButton>
    </div>
    <p v-else-if="!ordered.length" class="sessions__state">{{ t('sessions.empty') }}</p>
    <ul v-else class="sessions__list">
      <li v-for="session in ordered" :key="session.id" class="sessions__item">
        <component :is="iconOf(session)" class="sessions__icon" :size="20" aria-hidden="true" />
        <div class="sessions__text">
          <p class="sessions__name">
            <span class="sessions__device">{{ deviceName(session) }}</span>
            <span v-if="session.current" class="sessions__current">{{ t('sessions.current') }}</span>
          </p>
          <p class="sessions__meta">
            <span>{{ t('sessions.since', { date: startedAt(session) }) }}</span>
            <span v-if="!session.current">{{ t('sessions.lastUse', { time: lastUse(session) }) }}</span>
          </p>
        </div>
        <UiButton v-if="!session.current" size="sm" :aria-label="t('sessions.revokeFor', { device: deviceName(session) })" @click="ask(session)">
          {{ t('sessions.revoke') }}
        </UiButton>
      </li>
    </ul>
    <p v-if="done" class="sessions__done" role="status">{{ done }}</p>

    <UiDialog v-if="asking" :open="true" :title="t('sessions.confirmTitle')" size="sm" @update:open="close">
      <p class="sessions__question">{{ t('sessions.confirmText', { device: deviceName(asking) }) }}</p>
      <p v-if="revokeFailed" class="sessions__question is-error" role="alert">{{ t('sessions.revokeError') }}</p>
      <template #footer>
        <UiButton :disabled="revoking" @click="close">{{ t('form.cancel') }}</UiButton>
        <UiButton variant="danger" :loading="revoking" @click="revoke">{{ t('sessions.revoke') }}</UiButton>
      </template>
    </UiDialog>
  </UiPanel>
</template>

<style scoped>
.sessions__intro { margin: 0 0 var(--sp-4); color: var(--text-2); }
.sessions__list { display: grid; margin: 0; padding: 0; list-style: none; }
.sessions__item { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-3) 0; border-top: 1px solid var(--border); }
.sessions__item:first-child { border-top: 0; padding-top: 0; }
.sessions__icon { flex: none; color: var(--text-muted); }
.sessions__text { flex: 1; min-width: 0; }
.sessions__name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); margin: 0; font-weight: 600; color: var(--text); }
.sessions__current { padding: 2px var(--sp-2); border-radius: var(--r-full); background: var(--primary-subtle); color: var(--primary-text); font-size: var(--fs-xs); font-weight: 600; }
.sessions__meta { display: flex; flex-wrap: wrap; gap: 0 var(--sp-3); margin: 2px 0 0; font-size: var(--fs-sm); color: var(--text-muted); }
.sessions__state { margin: 0; color: var(--text-muted); }
.sessions__failed { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-3); color: var(--st-overdue); }
.sessions__done { margin: var(--sp-3) 0 0; font-size: var(--fs-sm); font-weight: 600; color: var(--st-done); }
.sessions__question { margin: 0; overflow-wrap: anywhere; }
.sessions__question.is-error { margin-top: var(--sp-3); color: var(--st-overdue); font-weight: 600; }
</style>
