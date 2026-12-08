<script setup>
import { useI18n } from 'vue-i18n';
import { Moon, Sun } from '@lucide/vue';
import { useSettingsStore } from '@/stores/settingsStore';
import UiIconButton from '@/components/ui/UiIconButton.vue';

// #147 FE5/FE6: the theme toggle top right (06_…:68). Signed in, the theme is
// saved for the user (T68); before login (local) it only switches the page.
const props = defineProps({ local: { type: Boolean, default: false } });

const { t } = useI18n();
const settingsStore = useSettingsStore();
</script>

<template>
  <UiIconButton data-test="theme-toggle" :label="settingsStore.isDark ? t('theme.toLight') : t('theme.toDark')"
    @click="settingsStore.toggleDark({ save: !props.local })">
    <Sun v-if="settingsStore.isDark" aria-hidden="true" />
    <Moon v-else aria-hidden="true" />
  </UiIconButton>
</template>
