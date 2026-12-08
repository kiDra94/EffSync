<script setup>
import './ui-control.css';

defineOptions({ inheritAttrs: false });
defineProps({
  modelValue: { type: String, default: '' },
  rows: { type: Number, default: 4 },
  id: { type: String, default: undefined },
  invalid: { type: Boolean, default: false },
  describedBy: { type: String, default: undefined },
});
defineEmits(['update:modelValue']);
</script>

<template>
  <textarea
    v-bind="$attrs"
    :id="id"
    class="ui-control ui-textarea"
    :rows="rows"
    :value="modelValue"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-describedby="describedBy"
    @input="$emit('update:modelValue', $event.target.value)"
  ></textarea>
</template>

<style scoped>
.ui-textarea { padding: 10px var(--sp-3); resize: vertical; }
</style>
