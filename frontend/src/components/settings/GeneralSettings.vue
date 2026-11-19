<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Palette } from '@lucide/vue';
import { useSettingsStore } from '@/stores/settingsStore';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiSegmented from '@/components/ui/UiSegmented.vue';
import LanguageSwitch from '@/components/settings/LanguageSwitch.vue';

// T67, T68 (M25): light, dark or the device's theme, stored per user on the
// server (decision Q8f); #147 FE4 (L2): the language beside it. FE16: the
// new design; the error is a message key
const { t } = useI18n();
const settingsStore = useSettingsStore();
const themes = computed(() => [
  { value: 'light', label: t('settings.theme.light') },
  { value: 'dark', label: t('settings.theme.dark') },
  { value: 'system', label: t('settings.theme.system') },
]);
const theme = computed({
  get: () => settingsStore.theme,
  set: (value) => settingsStore.setTheme(value),
});
</script>

<template>
  <UiPanel :title="t('settings.general')" class="ds general-settings">
    <div class="general-settings__row">
      <div class="general-settings__label">
        <Palette :size="18" aria-hidden="true" />
        <span>{{ t('settings.theme.label') }}</span>
      </div>
      <UiSegmented v-model="theme" :options="themes" :label="t('settings.theme.label')" />
      <p class="general-settings__hint">{{ t('settings.theme.hint') }}</p>
    </div>
    <div class="general-settings__row">
      <div class="general-settings__label"><span>{{ t('language.label') }}</span></div>
      <LanguageSwitch />
    </div>
    <p v-if="settingsStore.saveError" class="general-settings__error" role="alert">{{ t(settingsStore.saveError) }}</p>
  </UiPanel>
</template>

<style scoped>
.general-settings__row { display: grid; justify-items: start; gap: var(--sp-2); }
.general-settings__row + .general-settings__row { margin-top: var(--sp-5); padding-top: var(--sp-5); border-top: 1px solid var(--border); }
.general-settings__label { display: flex; align-items: center; gap: var(--sp-2); font-weight: 600; color: var(--text); }
.general-settings__label svg { color: var(--text-muted); }
.general-settings__hint { margin: 0; font-size: var(--fs-sm); color: var(--text-muted); }
.general-settings__error { margin: var(--sp-3) 0 0; font-size: var(--fs-sm); color: var(--st-overdue); }
</style>
