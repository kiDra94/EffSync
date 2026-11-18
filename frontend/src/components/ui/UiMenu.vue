<script setup>
import { nextTick, ref, onBeforeUnmount } from 'vue';
import { EllipsisVertical } from '@lucide/vue';

// FE3 (C7): a menu button. Arrow keys move (disabled items are skipped),
// Enter or Space selects, Escape or a click outside closes; the focus returns
// to the button. Also the keyboard path for drag and drop (status menu, FE8).
const props = defineProps({
  label: { type: String, required: true },
  items: { type: Array, required: true },
  // a visible text instead of the three-dots icon
  text: { type: String, default: '' },
  align: { type: String, default: 'end', validator: (v) => ['start', 'end'].includes(v) },
});
const emit = defineEmits(['select']);

const open = ref(false);
const root = ref(null);
const button = ref(null);
const list = ref(null);

const enabled = () => props.items.map((item, i) => (item.disabled ? -1 : i)).filter((i) => i >= 0);

// items are found by their data-index, not by a v-for ref array, whose order
// Vue doesn't guarantee after the items change (FE3 review)
function focusItem(index) {
  list.value?.querySelector(`[data-index="${index}"]`)?.focus();
}

const focusedIndex = () => {
  const index = Number(document.activeElement?.dataset?.index);
  return Number.isInteger(index) && list.value?.contains(document.activeElement) ? index : -1;
};

function onOutside(event) {
  if (!root.value?.contains(event.target)) hide(false);
}

async function show() {
  open.value = true;
  document.addEventListener('pointerdown', onOutside);
  await nextTick();
  focusItem(enabled()[0]);
}

function hide(returnFocus = true) {
  open.value = false;
  document.removeEventListener('pointerdown', onOutside);
  if (returnFocus) button.value?.focus();
}

function select(item) {
  if (item.disabled) return;
  emit('select', item.id);
  hide();
}

function onMenuKeydown(event) {
  const usable = enabled();
  const current = focusedIndex();
  const at = usable.indexOf(current);
  if (event.key === 'ArrowDown') { event.preventDefault(); focusItem(usable[(at + 1) % usable.length]); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); focusItem(usable[(at - 1 + usable.length) % usable.length]); }
  else if (event.key === 'Home') { event.preventDefault(); focusItem(usable[0]); }
  else if (event.key === 'End') { event.preventDefault(); focusItem(usable[usable.length - 1]); }
  else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (current >= 0) select(props.items[current]); }
  // stopPropagation: Escape closes only the menu, not a dialog around it
  else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); hide(); }
  else if (event.key === 'Tab') hide(false);
}

onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside));
</script>

<template>
  <div ref="root" class="ui-menu">
    <button
      ref="button"
      type="button"
      class="ui-menu__button"
      :class="{ 'has-text': text }"
      aria-haspopup="menu"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-label="text ? undefined : label"
      :title="text ? undefined : label"
      @click="open ? hide() : show()"
    >
      <template v-if="text">{{ text }}</template>
      <EllipsisVertical v-else :size="18" aria-hidden="true" />
    </button>
    <div v-if="open" ref="list" class="ui-menu__list" :class="`align-${align}`" role="menu" :aria-label="label" @keydown="onMenuKeydown">
      <button
        v-for="(item, index) in items"
        :key="item.id"
        :data-index="index"
        type="button"
        role="menuitem"
        tabindex="-1"
        class="ui-menu__item"
        :class="{ 'is-danger': item.danger }"
        :disabled="item.disabled"
        :aria-disabled="item.disabled ? 'true' : undefined"
        @click="select(item)"
        @mouseenter="!item.disabled && focusItem(index)"
      >
        <component :is="item.icon" v-if="item.icon" :size="16" aria-hidden="true" />
        {{ item.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.ui-menu { position: relative; display: inline-block; }
.ui-menu__button {
  display: inline-grid;
  place-items: center;
  min-width: 32px;
  height: 32px;
  padding: 0 6px;
  border: 0;
  border-radius: var(--r-full);
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
}
.ui-menu__button.has-text { padding: 0 var(--sp-3); border-radius: 8px; color: var(--text-2); font: 600 var(--fs-sm) / 1 var(--font); }
.ui-menu__button:hover, .ui-menu__button[aria-expanded="true"] { background: var(--bg-hover); color: var(--text); }
.ui-menu__list {
  position: absolute;
  top: calc(100% + 4px);
  z-index: 40;
  display: grid;
  min-width: 200px;
  padding: 6px;
  border: 1px solid var(--border);
  border-radius: var(--r-card);
  background: var(--bg-sheet);
  box-shadow: var(--shadow-3);
}
.ui-menu__list.align-end { right: 0; }
.ui-menu__list.align-start { left: 0; }
.ui-menu__item {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  height: 36px;
  padding: 0 var(--sp-3);
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  font: 500 var(--fs-sm) / 1 var(--font);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.ui-menu__item:focus { outline: none; background: var(--bg-hover); }
.ui-menu__item:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.ui-menu__item.is-danger { color: var(--st-overdue); }
.ui-menu__item:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
