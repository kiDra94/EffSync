<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ShieldCheck } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import GeneralSettings from '@/components/settings/GeneralSettings.vue';
import CalendarSettings from '@/components/settings/CalendarSettings.vue';

// #147 FE16: the app's settings, the look (theme and language) and the
// calendar; password, 2FA, notifications and e-mails live in the profile
const { t } = useI18n();
const authStore = useAuthStore();
const profileRoute = computed(() => ({ name: 'UserProfile', params: { id: authStore.userId }, query: { tab: 'security' } }));
</script>

<template>
  <div class="ds settings">
    <header class="settings__head">
      <h1 class="settings__title">{{ t('settings.title') }}</h1>
      <p class="settings__sub">{{ t('settings.sub') }}</p>
    </header>
    <GeneralSettings />
    <CalendarSettings />
    <p class="settings__note">
      <ShieldCheck :size="18" aria-hidden="true" />
      <span>{{ t('settings.profileNote') }} <RouterLink :to="profileRoute" class="settings__link">{{ t('settings.toProfile') }}</RouterLink></span>
    </p>
  </div>
</template>

<style scoped>
.settings { display: grid; gap: var(--sp-5); max-width: 760px; }
.settings__title { margin: 0; font-size: var(--fs-2xl); font-weight: 700; line-height: var(--lh-tight); color: var(--text); }
.settings__sub { margin: var(--sp-1) 0 0; color: var(--text-muted); }
.settings__note { display: flex; align-items: flex-start; gap: var(--sp-2); margin: 0; padding: var(--sp-3) var(--sp-4); border-radius: var(--r-card); background: var(--bg-subtle); color: var(--text-2); font-size: var(--fs-sm); }
.settings__note svg { flex: none; margin-top: 1px; color: var(--text-muted); }
.settings__link { color: var(--primary-text); font-weight: 600; }
.settings__link:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
</style>
