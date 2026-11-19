<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiToggle from '@/components/ui/UiToggle.vue';
import UiButton from '@/components/ui/UiButton.vue';

// FA-44 (T46): the e-mails a user wants, through the settings store (M25,
// decision Q19). #147 FE16 (decision K16): only the two the backend sends
// (deadline and mention mails), each saved when it is switched; comment
// mails and the digest are stored but never sent (future work F13)
const { t } = useI18n();
const settingsStore = useSettingsStore();
const authStore = useAuthStore();

const OPTIONS = [
  { key: 'email_on_deadline', label: 'email.deadline', description: 'email.deadlineHint' },
  { key: 'email_on_mention', label: 'email.mention', description: 'email.mentionHint' },
];
const preferences = reactive({ email_on_deadline: true, email_on_mention: true });
const loading = ref(true);
const loadFailed = ref(false);
const saving = ref(false);
const saveError = ref(false);
const saved = ref(false);
const address = computed(() => authStore.userDetails?.email ?? '');

async function load() {
  loading.value = true;
  loadFailed.value = false;
  try {
    const stored = await settingsStore.loadEmailPreferences();
    for (const { key } of OPTIONS) if (typeof stored?.[key] === 'boolean') preferences[key] = stored[key];
  } catch (error) {
    console.error('Fehler beim Laden der E-Mail-Einstellungen:', error);
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(load);

async function change(key, value) {
  const previous = preferences[key];
  preferences[key] = value;
  saving.value = true;
  saveError.value = false;
  saved.value = false;
  try {
    await settingsStore.saveEmailPreferences({ [key]: value });
    saved.value = true;
  } catch (error) {
    console.error('Fehler beim Speichern der E-Mail-Einstellungen:', error);
    preferences[key] = previous;
    saveError.value = true;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UiPanel :title="t('email.title')" class="ds email-prefs">
    <p class="email-prefs__intro">
      {{ address ? t('email.introTo', { address }) : t('email.intro') }}
    </p>
    <p v-if="loading" class="email-prefs__state" role="status">{{ t('email.loading') }}</p>
    <div v-else-if="loadFailed" class="email-prefs__failed" role="alert">
      <span>{{ t('email.loadError') }}</span>
      <UiButton size="sm" @click="load">{{ t('common.retry') }}</UiButton>
    </div>
    <ul v-else class="email-prefs__list">
      <li v-for="option in OPTIONS" :key="option.key">
        <UiToggle :model-value="preferences[option.key]" :label="t(option.label)" :description="t(option.description)"
          :disabled="saving" @update:model-value="change(option.key, $event)" />
      </li>
    </ul>
    <p v-if="saveError" class="email-prefs__error" role="alert">{{ t('email.saveError') }}</p>
    <p v-else-if="saved" class="email-prefs__saved" role="status">{{ t('email.saved') }}</p>
  </UiPanel>
</template>

<style scoped>
.email-prefs__intro { margin: 0 0 var(--sp-4); color: var(--text-2); overflow-wrap: anywhere; }
.email-prefs__list { display: grid; gap: var(--sp-4); margin: 0; padding: 0; list-style: none; }
.email-prefs__state { margin: 0; color: var(--text-muted); }
.email-prefs__failed { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-3); color: var(--st-overdue); }
.email-prefs__error { margin: var(--sp-3) 0 0; font-size: var(--fs-sm); color: var(--st-overdue); }
.email-prefs__saved { margin: var(--sp-3) 0 0; font-size: var(--fs-sm); font-weight: 600; color: var(--st-done); }
</style>
