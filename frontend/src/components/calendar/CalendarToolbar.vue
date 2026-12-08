<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChevronLeft, ChevronRight, Clock } from '@lucide/vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiSegmented from '@/components/ui/UiSegmented.vue';

// #147 FE11 (frame 10-2): Heute, back and forward, the title, "Stunden
// einblenden" and Tag, Woche, Monat, Jahr. In the day view a task dropped on
// an arrow moves a day earlier or later (M28).
const props = defineProps({
  title: { type: String, required: true },
  view: { type: String, required: true },
  showLessons: { type: Boolean, required: true },
  drag: { type: Object, required: true },
});
const emit = defineEmits(['today', 'prev', 'next', 'update:view', 'update:showLessons']);
const { t } = useI18n();

const views = computed(() => [
  { value: 'day', label: t('calendar.view.day') },
  { value: 'week', label: t('calendar.view.week') },
  { value: 'month', label: t('calendar.view.month') },
  { value: 'year', label: t('calendar.view.year') },
]);
const relative = computed(() => props.view === 'day');
const over = (offset) => relative.value && props.drag.dragOverRelativeTarget === offset;
function onDrop(offset) {
  if (relative.value) props.drag.dropOnRelative(offset);
}
</script>

<template>
  <div class="cal-toolbar">
    <div class="cal-toolbar__nav">
      <UiButton size="sm" data-test="today" @click="emit('today')">{{ t('calendar.today') }}</UiButton>
      <button
        v-for="step in [-1, 1]"
        :key="step"
        type="button"
        class="cal-toolbar__step"
        :class="{ 'drag-over': over(step) }"
        :data-test="step < 0 ? 'prev' : 'next'"
        :aria-label="step < 0 ? t('calendar.prev') : t('calendar.next')"
        :title="step < 0 ? t('calendar.prev') : t('calendar.next')"
        @click="emit(step < 0 ? 'prev' : 'next')"
        @dragover.prevent="relative && drag.overRelative(step)"
        @dragleave="relative && drag.leaveRelative(step)"
        @drop.prevent="onDrop(step)"
      >
        <component :is="step < 0 ? ChevronLeft : ChevronRight" aria-hidden="true" />
      </button>
      <h1 class="cal-toolbar__title">{{ title }}</h1>
    </div>
    <div class="cal-toolbar__views">
      <button
        v-if="view !== 'year'"
        type="button"
        class="cal-toolbar__lessons"
        :class="{ 'is-on': showLessons }"
        data-test="lessons-toggle"
        :aria-pressed="showLessons ? 'true' : 'false'"
        @click="emit('update:showLessons', !showLessons)"
      >
        <Clock aria-hidden="true" />{{ t('calendar.showLessons') }}
      </button>
      <UiSegmented :model-value="view" :options="views" :label="t('calendar.viewLabel')" @update:model-value="emit('update:view', $event)" />
    </div>
  </div>
</template>

<style scoped>
.cal-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.cal-toolbar__nav { display: flex; align-items: center; gap: var(--sp-1); min-width: 0; }
.cal-toolbar__title { margin: 0 0 0 var(--sp-3); font-size: var(--fs-2xl); font-weight: 650; line-height: 1.2; }
.cal-toolbar__step { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-2); cursor: pointer; }
.cal-toolbar__step:hover { background: var(--bg-hover); }
.cal-toolbar__step:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.cal-toolbar__step.drag-over { background: var(--primary-subtle); color: var(--primary-text); outline: 2px dashed var(--primary); }
.cal-toolbar__step svg { width: 20px; height: 20px; }
.cal-toolbar__views { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.cal-toolbar__lessons { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 var(--sp-3); border: 1px solid var(--border-strong); border-radius: var(--r-full); background: var(--bg-sheet); color: var(--text-2); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.cal-toolbar__lessons.is-on { border-color: transparent; background: var(--primary-subtle); color: var(--primary-text); }
.cal-toolbar__lessons:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.cal-toolbar__lessons svg { width: 16px; height: 16px; }
@media (max-width: 600px) {
  .cal-toolbar__title { margin-left: var(--sp-1); font-size: var(--fs-lg); }
}
</style>
