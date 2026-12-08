<script setup>
import './ui-control.css';

defineOptions({ inheritAttrs: false });
defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  id: { type: String, default: undefined },
  invalid: { type: Boolean, default: false },
  describedBy: { type: String, default: undefined },
});
defineEmits(['update:modelValue']);
</script>

<template>
  <input
    v-bind="$attrs"
    :id="id"
    class="ui-control"
    :type="type"
    :value="modelValue"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-describedby="describedBy"
    @input="$emit('update:modelValue', $event.target.value)"
  />
</template>
