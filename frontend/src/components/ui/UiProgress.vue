<script setup>
import { computed } from 'vue';

// FE3: a named progress bar (axe: aria-progressbar-name)
const props = defineProps({
  value: { type: Number, required: true },
  label: { type: String, required: true },
});
const clamped = computed(() => Math.min(100, Math.max(0, Math.round(props.value))));
</script>

<template>
  <div
    class="ui-progress"
    :class="{ 'is-done': clamped === 100 }"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="clamped"
  >
    <span class="ui-progress__fill" :style="{ width: `${clamped}%` }"></span>
  </div>
</template>

<style scoped>
.ui-progress { height: 6px; overflow: hidden; border-radius: var(--r-full); background: var(--bg-hover); }
.ui-progress__fill { display: block; height: 100%; border-radius: inherit; background: var(--primary-text); transition: width var(--dur) var(--ease-out); }
.ui-progress.is-done .ui-progress__fill { background: var(--st-done); }
</style>
