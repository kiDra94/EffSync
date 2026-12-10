<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiToggle from '@/components/ui/UiToggle.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiSegmented from '@/components/ui/UiSegmented.vue';

// FA-44 (T46): the e-mails a user wants, through the settings store (M25,
// decision Q19), each saved when it is switched (#147 FE16, decision K16).
// #161 (F13): comment mails and the digest are sent now, so they are back;
// while the digest is on, comments come in it instead of single mails (P6),
// and it runs daily or weekly (P3: monthly is dropped)
const { t } = useI18n();
const settingsStore = useSettingsStore();
const authStore = useAuthStore();

const MAILS = [
  { key: 'email_on_deadline', label: 'email.deadline', description: 'email.deadlineHint' },
  { key: 'email_on_mention', label: 'email.mention', description: 'email.mentionHint' },
  { key: 'email_on_comment', label: 'email.comment', description: 'email.commentHint' },
];
const SWITCHES = [...MAILS.map((option) => option.key), 'email_digest'];
const preferences = reactive({
  email_on_deadline: true,
  email_on_mention: true,
  email_on_comment: false,
  email_digest: false,
  digest_frequency: 'daily',
});
const loading = ref(true);
const loadFailed = ref(false);
const saving = ref(false);
const saveError = ref(false);
const saved = ref(false);
const address = computed(() => authStore.userDetails?.email ?? '');
const frequencies = computed(() => [
  { value: 'daily', label: t('email.daily') },
  { value: 'weekly', label: t('email.weekly') },
]);

// the comment mail's hint says where comments go while the digest is on
const hintOf = (option) =>
  t(option.key === 'email_on_comment' && preferences.email_digest ? 'email.commentInDigest' : option.description);

async function load() {
  loading.value = true;
  loadFailed.value = false;
  try {
    const stored = await settingsStore.loadEmailPreferences();
    for (const key of SWITCHES) if (typeof stored?.[key] === 'boolean') preferences[key] = stored[key];
    // an old "monthly" counts as weekly, as on the server
    if (stored?.digest_frequency) preferences.digest_frequency = stored.digest_frequency === 'daily' ? 'daily' : 'weekly';
  } catch (error) {
    console.error('Fehler beim Laden der E-Mail-Einstellungen:', error);
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(load);

async function change(key, value) {
  if (preferences[key] === value) return;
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
  <UiPanel :title="t('email.title')" class="email-prefs">
    <p class="email-prefs__intro">
      {{ address ? t('email.introTo', { address }) : t('email.intro') }}
    </p>
    <p v-if="loading" class="email-prefs__state" role="status">{{ t('email.loading') }}</p>
    <div v-else-if="loadFailed" class="email-prefs__failed" role="alert">
      <span>{{ t('email.loadError') }}</span>
      <UiButton size="sm" @click="load">{{ t('common.retry') }}</UiButton>
    </div>
    <ul v-else class="email-prefs__list">
      <li v-for="option in MAILS" :key="option.key">
        <UiToggle :model-value="preferences[option.key]" :label="t(option.label)" :description="hintOf(option)"
          :disabled="saving" @update:model-value="change(option.key, $event)" />
      </li>
      <li class="email-prefs__digest">
        <UiToggle :model-value="preferences.email_digest" :label="t('email.digest')" :description="t('email.digestHint')"
          :disabled="saving" @update:model-value="change('email_digest', $event)" />
        <UiSegmented v-if="preferences.email_digest" class="email-prefs__frequency" :model-value="preferences.digest_frequency"
          :options="frequencies" :label="t('email.frequency')" @update:model-value="change('digest_frequency', $event)" />
      </li>
    </ul>
    <p v-if="saveError" class="email-prefs__error" role="alert">{{ t('email.saveError') }}</p>
    <p v-else-if="saved" class="email-prefs__saved" role="status">{{ t('email.saved') }}</p>
  </UiPanel>
</template>

<style scoped>
.email-prefs__intro { margin: 0 0 var(--sp-4); color: var(--text-2); overflow-wrap: anywhere; }
.email-prefs__list { display: grid; gap: var(--sp-4); margin: 0; padding: 0; list-style: none; }
.email-prefs__digest { display: grid; gap: var(--sp-3); padding-top: var(--sp-4); border-top: 1px solid var(--border); }
.email-prefs__frequency { justify-self: start; }
.email-prefs__state { margin: 0; color: var(--text-muted); }
.email-prefs__failed { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-3); color: var(--st-overdue); }
.email-prefs__error { margin: var(--sp-3) 0 0; font-size: var(--fs-sm); color: var(--st-overdue); }
.email-prefs__saved { margin: var(--sp-3) 0 0; font-size: var(--fs-sm); font-weight: 600; color: var(--st-done); }
</style>
