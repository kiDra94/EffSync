<script setup>

// #147 FE15: tabs as a tablist (WAI-ARIA): only the selected tab takes the
// focus; the arrows, Home and End move and select. The page renders one
// panel with id `${idPrefix}-panel`, labelled by `${idPrefix}-tab-${modelValue}`.
const props = defineProps({
  // [{ id, label, count?, countLabel? }]: a count shows beside the name (#147 FE16)
  tabs: { type: Array, required: true },
  modelValue: { type: String, required: true },
  label: { type: String, required: true },
  idPrefix: { type: String, required: true },
});
const emit = defineEmits(['update:modelValue']);

function onKey(event, index) {
  const last = props.tabs.length - 1;
  const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  emit('update:modelValue', props.tabs[next].id);
  // by id: a v-for ref array isn't kept in order when the tabs change (FE15 review)
  document.getElementById(`${props.idPrefix}-tab-${props.tabs[next].id}`)?.focus();
}
</script>

<template>
  <div class="ui-tabs" role="tablist" :aria-label="label">
    <button v-for="(tab, index) in tabs" :id="`${idPrefix}-tab-${tab.id}`" :key="tab.id" type="button" role="tab"
      :data-tab="tab.id" :aria-selected="modelValue === tab.id ? 'true' : 'false'" :aria-controls="modelValue === tab.id ? `${idPrefix}-panel` : undefined"
      :tabindex="modelValue === tab.id ? 0 : -1" @click="emit('update:modelValue', tab.id)" @keydown="onKey($event, index)">{{ tab.label }}<template v-if="tab.count"><span class="ui-tabs__count num" aria-hidden="true">{{ tab.count }}</span><span v-if="tab.countLabel" class="visually-hidden">, {{ tab.countLabel }}</span></template></button>
  </div>
</template>

<style scoped>
.ui-tabs { display: flex; flex-wrap: wrap; gap: 0 var(--sp-1); border-bottom: 1px solid var(--border); }
.ui-tabs button { flex: none; padding: var(--sp-2) var(--sp-3); border: 0; border-bottom: 2px solid transparent; background: none; color: var(--text-muted); font: 600 var(--fs-sm) var(--font); white-space: nowrap; cursor: pointer; }
.ui-tabs button:hover { color: var(--text); }
.ui-tabs button[aria-selected="true"] { border-bottom-color: var(--primary); color: var(--primary-text); }
.ui-tabs__count { display: inline-grid; place-items: center; min-width: 20px; height: 20px; margin-left: 6px; padding: 0 6px; border-radius: var(--r-full); background: var(--primary); color: var(--text-on-primary); font-size: var(--fs-xs); font-weight: 700; }
.ui-tabs button:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
</style>
