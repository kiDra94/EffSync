<script setup>
// FE3 (C6): an icon-only button always carries its name
defineProps({
  label: { type: String, required: true },
  size: { type: String, default: 'md', validator: (v) => ['md', 'sm'].includes(v) },
});
defineEmits(['click']);
</script>

<template>
  <button type="button" class="ui-icon-btn" :class="{ 'ui-icon-btn--sm': size === 'sm' }" :aria-label="label" :title="label" @click="$emit('click', $event)">
    <slot />
  </button>
</template>

<style scoped>
.ui-icon-btn {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: var(--r-full);
  background: transparent;
  color: var(--text-2);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);
}
.ui-icon-btn:hover { background: var(--bg-hover); }
.ui-icon-btn:active { background: var(--bg-pressed); }
.ui-icon-btn :deep(.lucide) { width: 20px; height: 20px; }
.ui-icon-btn--sm { width: 32px; height: 32px; }
.ui-icon-btn--sm :deep(.lucide) { width: 18px; height: 18px; }
@media (max-width: 900px) {
  /* touch targets on phones */
  .ui-icon-btn:not(.ui-icon-btn--sm) { width: 44px; height: 44px; }
}
</style>
