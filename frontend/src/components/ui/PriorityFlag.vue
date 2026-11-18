<script setup>
import { computed } from 'vue';
import { Flag } from '@lucide/vue';
import { priorityOf } from '@/config/taskStatus';

// FE3 (T20, T58): the priority as a flag in its traffic-light color
const props = defineProps({
  priority: { type: [Number, String], required: true },
  hideLabel: { type: Boolean, default: false },
});
const info = computed(() => priorityOf(props.priority));
</script>

<template>
  <span
    v-if="info"
    class="ui-prio"
    :class="`prio-${info.tone}`"
    :role="hideLabel ? 'img' : undefined"
    :aria-label="hideLabel ? `Priorität: ${info.label}` : undefined"
  >
    <Flag :size="15" :stroke-width="2.25" aria-hidden="true" />
    <template v-if="!hideLabel">{{ info.label }}</template>
  </span>
</template>

<style scoped>
.ui-prio { display: inline-flex; align-items: center; gap: 4px; font: 600 var(--fs-xs) / 1 var(--font); }
.prio-low { color: var(--prio-low); }
.prio-mid { color: var(--prio-mid); }
.prio-high { color: var(--prio-high); }
.prio-urgent { color: var(--prio-urgent); }
</style>
