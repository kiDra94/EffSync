<script setup>
import { computed, ref } from 'vue';

// FE3 (C7): a segmented control as a radio group: one tab stop, arrow keys move
const props = defineProps({
  modelValue: { type: [String, Number], required: true },
  options: { type: Array, required: true },
  label: { type: String, required: true },
  iconOnly: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue']);
const buttons = ref([]);
// the tab stop: the checked option, or the first when none matches (FE3 review)
const tabStop = computed(() => Math.max(0, props.options.findIndex((o) => o.value === props.modelValue)));

function move(index, step) {
  const next = (index + step + props.options.length) % props.options.length;
  emit('update:modelValue', props.options[next].value);
  buttons.value[next]?.focus();
}

function onKeydown(event, index) {
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); move(index, 1); }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); move(index, -1); }
}
</script>

<template>
  <div class="ui-seg" role="radiogroup" :aria-label="label">
    <button
      v-for="(option, index) in options"
      :key="option.value"
      ref="buttons"
      type="button"
      role="radio"
      class="ui-seg__option"
      :class="{ 'is-on': option.value === modelValue }"
      :aria-checked="option.value === modelValue ? 'true' : 'false'"
      :tabindex="index === tabStop ? 0 : -1"
      :aria-label="iconOnly ? option.label : undefined"
      :title="iconOnly ? option.label : undefined"
      @click="emit('update:modelValue', option.value)"
      @keydown="onKeydown($event, index)"
    >
      <component :is="option.icon" v-if="option.icon" :size="16" aria-hidden="true" />
      <span v-if="!iconOnly" class="ui-seg__label">{{ option.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.ui-seg { display: inline-flex; gap: 2px; padding: 3px; border-radius: var(--r-control); background: var(--bg-hover); }
.ui-seg__option {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 var(--sp-3);
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text-2);
  font: 500 var(--fs-sm) / 1 var(--font);
  cursor: pointer;
}
.ui-seg__option.is-on { background: var(--bg-sheet); color: var(--text); font-weight: 600; box-shadow: var(--shadow-1); }
</style>
