<script setup>
import { computed } from 'vue';
import { ChevronDown } from '@lucide/vue';
import './ui-control.css';

// FE3: a native select (keyboard and screen readers for free) in the system's look
defineOptions({ inheritAttrs: false });
const props = defineProps({
  modelValue: { type: [String, Number, Boolean, null], default: null },
  options: { type: Array, required: true },
  placeholder: { type: String, default: '' },
  id: { type: String, default: undefined },
  invalid: { type: Boolean, default: false },
  describedBy: { type: String, default: undefined },
});
const emit = defineEmits(['update:modelValue']);

// the DOM only knows strings: the option index carries the original value
const selectedIndex = computed(() => props.options.findIndex((o) => o.value === props.modelValue));

function onChange(event) {
  const index = Number(event.target.value);
  emit('update:modelValue', index < 0 ? null : props.options[index].value);
}
</script>

<template>
  <div class="ui-select">
    <select
      v-bind="$attrs"
      :id="id"
      class="ui-control ui-select__control"
      :value="selectedIndex"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="describedBy"
      @change="onChange"
    >
      <!-- without a placeholder: an empty, hidden choice, so a value that matches
           no option doesn't look like the first option (FE3 review) -->
      <option v-if="placeholder || selectedIndex < 0" :value="-1" :disabled="!placeholder" :hidden="!placeholder">{{ placeholder }}</option>
      <option v-for="(option, index) in options" :key="index" :value="index">{{ option.label }}</option>
    </select>
    <ChevronDown class="ui-select__chevron" :size="16" aria-hidden="true" />
  </div>
</template>

<style scoped>
.ui-select { position: relative; }
.ui-select__control { appearance: none; padding-right: 36px; cursor: pointer; }
.ui-select__chevron { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
</style>
