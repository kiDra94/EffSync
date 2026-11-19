<script setup>
import { useId } from 'vue';

// FE3: an on/off switch with its label; #147 FE16: a line that describes it
// (read with the switch) and a lock while a change is saved
defineProps({
  modelValue: { type: Boolean, required: true },
  label: { type: String, required: true },
  description: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
});
defineEmits(['update:modelValue']);
const id = `toggle-${useId()}`;
const descriptionId = `${id}-desc`;
</script>

<template>
  <label class="ui-toggle">
    <button
      type="button"
      role="switch"
      class="ui-toggle__track"
      :class="{ 'is-on': modelValue }"
      :aria-checked="modelValue ? 'true' : 'false'"
      :aria-labelledby="`${id}-label`"
      :aria-describedby="description ? descriptionId : undefined"
      :disabled="disabled"
      @click="$emit('update:modelValue', !modelValue)"
    ></button>
    <span class="ui-toggle__text">
      <span :id="`${id}-label`">{{ label }}</span>
      <span v-if="description" :id="descriptionId" class="ui-toggle__desc">{{ description }}</span>
    </span>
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
.ui-toggle__track:disabled { opacity: 0.6; cursor: default; }
.ui-toggle__text { display: grid; gap: 2px; }
.ui-toggle__desc { font-size: var(--fs-sm); color: var(--text-muted); }
</style>
