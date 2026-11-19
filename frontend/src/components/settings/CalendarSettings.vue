<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettingsStore } from '@/stores/settingsStore';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiToggle from '@/components/ui/UiToggle.vue';
import UiField from '@/components/ui/UiField.vue';
import UiSelect from '@/components/ui/UiSelect.vue';

// #147 FE16 (decision K15): what the calendar shows, stored on the server
// with the theme. Before, these settings were kept in localStorage and
// nothing read them; the old status, priority and end-hour filters are gone
const { t } = useI18n();
const settingsStore = useSettingsStore();

const SWITCHES = [
  { key: 'calendar_hide_completed', label: 'settings.calendar.hideCompleted', description: 'settings.calendar.hideCompletedHint' },
  { key: 'calendar_only_mine', label: 'settings.calendar.onlyMine', description: 'settings.calendar.onlyMineHint' },
  { key: 'calendar_show_lessons', label: 'settings.calendar.showLessons', description: 'settings.calendar.showLessonsHint' },
];
// the time grid opens at 00:00 to 12:00 (the backend's range)
const hours = Array.from({ length: 13 }, (_, hour) => ({ value: hour, label: `${String(hour).padStart(2, '0')}:00` }));
const dayStart = computed({
  get: () => settingsStore.calendar.calendar_day_start,
  set: (value) => settingsStore.setCalendar({ calendar_day_start: value }),
});
</script>

<template>
  <UiPanel :title="t('settings.calendar.title')" class="ds calendar-settings">
    <ul class="calendar-settings__list">
      <li v-for="item in SWITCHES" :key="item.key">
        <UiToggle :model-value="settingsStore.calendar[item.key]" :label="t(item.label)" :description="t(item.description)"
          @update:model-value="settingsStore.setCalendar({ [item.key]: $event })" />
      </li>
    </ul>
    <UiField v-slot="field" id="calendar-day-start" :label="t('settings.calendar.dayStart')" :help="t('settings.calendar.dayStartHint')"
      class="calendar-settings__start">
      <UiSelect :id="field.id" v-model="dayStart" :options="hours" :described-by="field.describedBy" />
    </UiField>
    <p v-if="settingsStore.calendarSaveError" class="calendar-settings__error" role="alert">{{ t(settingsStore.calendarSaveError) }}</p>
  </UiPanel>
</template>

<style scoped>
.calendar-settings__list { display: grid; gap: var(--sp-4); margin: 0; padding: 0; list-style: none; }
.calendar-settings__start { max-width: 360px; margin-top: var(--sp-5); }
.calendar-settings__error { margin: var(--sp-3) 0 0; font-size: var(--fs-sm); color: var(--st-overdue); }
</style>
