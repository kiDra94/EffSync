<script setup>
import { ChevronDown } from '@lucide/vue';

// FE3: a filter toggle (pressed) or a chip that opens a menu (menu)
defineProps({
  pressed: { type: Boolean, default: undefined },
  menu: { type: Boolean, default: false },
});
defineEmits(['click']);
</script>

<template>
  <button
    type="button"
    class="ui-chip-btn"
    :class="{ 'is-on': pressed }"
    :aria-pressed="!menu && pressed !== undefined ? String(pressed) : undefined"
    :aria-haspopup="menu ? 'menu' : undefined"
    @click="$emit('click', $event)"
  >
    <slot name="icon" />
    <slot />
    <ChevronDown v-if="menu" :size="14" aria-hidden="true" />
  </button>
</template>

<style scoped>
.ui-chip-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 var(--sp-3);
  border: 1px solid var(--border-strong);
  border-radius: var(--r-full);
  background: var(--bg-sheet);
  color: var(--text-2);
  font: 500 var(--fs-sm) / 1 var(--font);
  white-space: nowrap;
  cursor: pointer;
}
.ui-chip-btn:hover { background: var(--bg-hover); }
.ui-chip-btn.is-on { border-color: transparent; background: var(--primary-subtle); color: var(--primary-text); font-weight: 600; }
.ui-chip-btn :deep(.lucide) { width: 16px; height: 16px; }
</style>
