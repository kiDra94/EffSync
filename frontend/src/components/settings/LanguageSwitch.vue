<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Languages } from '@lucide/vue';
import UiSegmented from '@/components/ui/UiSegmented.vue';
import { useSettingsStore } from '@/stores/settingsStore';

// #147 FE4 (decisions L1, L2): Deutsch or English. Signed in, the choice is
// stored on the server; on the login page (local) only in this browser.
const props = defineProps({ local: { type: Boolean, default: false } });

const { t } = useI18n();
const settingsStore = useSettingsStore();

const options = computed(() => [
  { value: 'de', label: t('language.de') },
  { value: 'en', label: t('language.en') },
]);
const language = computed({
  get: () => settingsStore.language,
  set: (value) => settingsStore.setLanguage(value, { save: !props.local }),
});
</script>

<template>
  <div class="language-switch">
    <Languages :size="18" aria-hidden="true" class="language-switch__icon" />
    <UiSegmented v-model="language" :options="options" :label="t('language.label')" />
    <p v-if="settingsStore.languageSaveError" class="language-switch__error" role="alert">{{ t(settingsStore.languageSaveError) }}</p>
  </div>
</template>

<style scoped>
.language-switch { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.language-switch__error { flex-basis: 100%; margin: 0; font-size: var(--fs-xs); color: var(--st-overdue); }
.language-switch__icon { color: var(--text-muted); }
</style>
