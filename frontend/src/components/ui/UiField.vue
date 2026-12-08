<script setup>
import { computed, useId } from 'vue';
import { CircleExclamationPoint } from '@lucide/vue';

// FE3: label above the control, help and error below (labels never as placeholders)
const props = defineProps({
  label: { type: String, required: true },
  id: { type: String, default: null },
  help: { type: String, default: '' },
  error: { type: String, default: '' },
});

const generated = useId();
const fieldId = computed(() => props.id || `field-${generated}`);
const describedBy = computed(() => [props.help && `${fieldId.value}-help`, props.error && `${fieldId.value}-error`].filter(Boolean).join(' ') || undefined);
</script>

<template>
  <div class="ui-field">
    <label :for="fieldId" class="ui-field__label">{{ label }}</label>
    <slot :id="fieldId" :described-by="describedBy" :invalid="Boolean(error)" />
    <p v-if="help" :id="`${fieldId}-help`" class="ui-field__help">{{ help }}</p>
    <p v-if="error" :id="`${fieldId}-error`" class="ui-field__error" role="alert">
      <CircleExclamationPoint :size="14" aria-hidden="true" />{{ error }}
    </p>
  </div>
</template>

<style scoped>
.ui-field { display: grid; gap: 6px; }
.ui-field__label { font-size: var(--fs-sm); font-weight: 600; color: var(--text-2); }
.ui-field__help { margin: 0; font-size: var(--fs-xs); color: var(--text-muted); }
.ui-field__error { display: flex; align-items: center; gap: 6px; margin: 0; font-size: var(--fs-xs); font-weight: 500; color: var(--st-overdue); }
</style>
