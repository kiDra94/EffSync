<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Search, UserRoundCheck, Flag, CalendarClock, Tag, ArrowDownUp, X } from '@lucide/vue';
import { PRIORITIES } from '@/config/priorities';
import { statusOf } from '@/config/taskStatus';
import UiMenu from '@/components/ui/UiMenu.vue';
import UiFilterChip from '@/components/ui/UiFilterChip.vue';

// #147 FE8 (frame 3-2): the task toolbar (replaces TaskFilters, T57): text,
// Meine Aufgaben, Priorität, Fälligkeit, Tags and the sort order; the
// filtering itself stays in useTaskFilters
const props = defineProps({
  filters: { type: Object, required: true },
  tags: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:filters']);
const { t } = useI18n();

const set = (key, value) => emit('update:filters', { ...props.filters, [key]: value });
const menu = (options, current) => options.map((o) => ({ ...o, checked: o.id === current }));
const labelOf = (options, current) => options.find((o) => o.id === current)?.label;

const priorities = computed(() => [{ id: 'all', label: t('toolbar.all') }, ...PRIORITIES.map((p) => ({ id: p.id, label: p.label }))]);
// written out, so check:i18n sees every key in use
const DUE_KEYS = { all: 'toolbar.due.all', overdue: 'toolbar.due.overdue', today: 'toolbar.due.today', week: 'toolbar.due.week', none: 'toolbar.due.none' };
const SORT_KEYS = { date: 'toolbar.sort.date', priority: 'toolbar.sort.priority', title: 'toolbar.sort.title', progress: 'toolbar.sort.progress' };
const dues = computed(() => Object.entries(DUE_KEYS).map(([id, key]) => ({ id, label: t(key) })));
// an active tag that no task carries anymore stays, so it can be cleared (FE8 review)
const tagList = computed(() => (props.filters.tag !== 'all' && !props.tags.includes(props.filters.tag) ? [...props.tags, props.filters.tag] : props.tags));
const tagItems = computed(() => [{ id: 'all', label: t('toolbar.all') }, ...tagList.value.map((name) => ({ id: name, label: name }))]);
const sorts = computed(() => Object.entries(SORT_KEYS).map(([id, key]) => ({ id, label: t(key) })));

const chip = (options, current, title) => (current === 'all' ? title : labelOf(options, current) ?? title);
</script>

<template>
  <div class="toolbar" role="group" :aria-label="t('toolbar.label')">
    <label class="toolbar__search">
      <Search aria-hidden="true" />
      <input type="search" :value="filters.search" :placeholder="t('toolbar.search')" :aria-label="t('toolbar.search')"
        @input="set('search', $event.target.value)" />
    </label>
    <UiFilterChip data-test="mine" :pressed="filters.mine" @click="set('mine', !filters.mine)">
      <template #icon><UserRoundCheck :size="16" aria-hidden="true" /></template>{{ t('toolbar.mine') }}
    </UiFilterChip>
    <UiMenu chip align="start" :active="filters.priority !== 'all'" :label="t('toolbar.priority')"
      :text="chip(priorities, filters.priority, t('toolbar.priority'))" :items="menu(priorities, filters.priority)" @select="set('priority', $event)">
      <template #icon><Flag :size="16" aria-hidden="true" /></template>
    </UiMenu>
    <UiMenu chip align="start" :active="filters.due !== 'all'" :label="t('toolbar.dueLabel')"
      :text="chip(dues, filters.due, t('toolbar.dueLabel'))" :items="menu(dues, filters.due)" @select="set('due', $event)">
      <template #icon><CalendarClock :size="16" aria-hidden="true" /></template>
    </UiMenu>
    <UiMenu v-if="tagList.length" chip align="start" :active="filters.tag !== 'all'" :label="t('toolbar.tags')"
      :text="chip(tagItems, filters.tag, t('toolbar.tags'))" :items="menu(tagItems, filters.tag)" @select="set('tag', $event)">
      <template #icon><Tag :size="16" aria-hidden="true" /></template>
    </UiMenu>
    <button v-if="filters.status !== 'all'" type="button" class="ui-chip-btn is-on" data-test="status-filter"
      :aria-label="t('toolbar.clearStatus', { status: t(statusOf(filters.status).labelKey) })" @click="set('status', 'all')">
      {{ t(statusOf(filters.status).labelKey) }}<X :size="14" aria-hidden="true" />
    </button>
    <UiMenu chip class="toolbar__sort" :label="t('toolbar.sortLabel')" :text="labelOf(sorts, filters.sortBy)"
      :items="menu(sorts, filters.sortBy)" @select="set('sortBy', $event)">
      <template #icon><ArrowDownUp :size="16" aria-hidden="true" /></template>
    </UiMenu>
  </div>
</template>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.toolbar__search { position: relative; flex: 0 1 260px; min-width: 180px; margin: 0; }
.toolbar__search svg { position: absolute; top: 10px; left: 12px; width: 16px; height: 16px; color: var(--text-muted); stroke-width: 1.75; }
.toolbar__search input {
  width: 100%;
  height: 36px;
  padding: 0 var(--sp-3) 0 36px;
  border: 1px solid var(--border-strong);
  border-radius: var(--r-full);
  background: var(--bg-sheet);
  color: var(--text);
  font: var(--fs-sm) var(--font);
}
.toolbar__search input::placeholder { color: var(--text-muted); }
.toolbar__search input:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 1px; }
.toolbar__sort { margin-left: auto; }
@media (max-width: 600px) {
  .toolbar__search { flex: 1 1 100%; }
  .toolbar__sort { margin-left: 0; }
}
</style>
