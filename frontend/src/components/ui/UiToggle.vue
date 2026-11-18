<script setup>
// FE3: an on/off switch with its label
defineProps({
  modelValue: { type: Boolean, required: true },
  label: { type: String, required: true },
});
defineEmits(['update:modelValue']);
</script>

<template>
  <label class="ui-toggle">
    <button
      type="button"
      role="switch"
      class="ui-toggle__track"
      :class="{ 'is-on': modelValue }"
      :aria-checked="modelValue ? 'true' : 'false'"
      @click="$emit('update:modelValue', !modelValue)"
    ></button>
    <span>{{ label }}</span>
  </label>
</template>

<style scoped>
.ui-toggle { display: inline-flex; align-items: center; gap: var(--sp-3); cursor: pointer; }
.ui-toggle__track {
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--r-full);
  background: var(--border-input);
  cursor: pointer;
}
.ui-toggle__track::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--bg-sheet);
  transition: transform var(--dur) var(--ease-out);
}
.ui-toggle__track.is-on { background: var(--primary); }
.ui-toggle__track.is-on::after { transform: translateX(16px); }
</style>
