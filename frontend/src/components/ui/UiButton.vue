<script setup>
// FE3: the button of the design system (frame 2-2)
const props = defineProps({
  variant: { type: String, default: 'secondary', validator: (v) => ['primary', 'secondary', 'tonal', 'ghost', 'danger'].includes(v) },
  size: { type: String, default: 'md', validator: (v) => ['md', 'sm'].includes(v) },
  type: { type: String, default: 'button' },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
});
const emit = defineEmits(['click']);

function onClick(event) {
  if (!props.loading && !props.disabled) emit('click', event);
}
</script>

<template>
  <button
    :type="type"
    class="ui-btn"
    :class="[`ui-btn--${variant}`, { 'ui-btn--sm': size === 'sm', 'ui-btn--block': block }]"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
    @click="onClick"
  >
    <span v-if="loading" class="ui-btn__spinner" aria-hidden="true"></span>
    <slot name="icon" />
    <slot />
  </button>
</template>

<style scoped>
.ui-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  height: 40px;
  padding: 0 var(--sp-4);
  border: 1px solid transparent;
  border-radius: var(--r-control);
  font: 600 var(--fs-md) / 1 var(--font);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out), border-color var(--dur-fast), transform var(--dur-fast);
}
.ui-btn:active:not(:disabled) { transform: translateY(1px); }
.ui-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.ui-btn :deep(.lucide) { width: 18px; height: 18px; }

.ui-btn--primary { background: var(--primary); color: var(--text-on-primary); }
.ui-btn--primary:hover:not(:disabled) { background: var(--primary-hover); }
.ui-btn--secondary { background: var(--bg-sheet); color: var(--text); border-color: var(--border-strong); }
.ui-btn--secondary:hover:not(:disabled) { background: var(--bg-hover); }
.ui-btn--tonal { background: var(--primary-subtle); color: var(--primary-text); }
.ui-btn--tonal:hover:not(:disabled) { background: var(--bg-pressed); }
.ui-btn--ghost { background: transparent; color: var(--text-2); }
.ui-btn--ghost:hover:not(:disabled) { background: var(--bg-hover); }
.ui-btn--danger { background: var(--danger); color: var(--text-on-danger); }

.ui-btn--sm { height: 32px; padding: 0 var(--sp-3); font-size: var(--fs-sm); border-radius: 8px; }
.ui-btn--sm :deep(.lucide) { width: 16px; height: 16px; }
.ui-btn--block { width: 100%; }

.ui-btn__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: var(--r-full);
  animation: ui-spin 0.7s linear infinite;
}
@keyframes ui-spin { to { transform: rotate(360deg); } }
</style>
