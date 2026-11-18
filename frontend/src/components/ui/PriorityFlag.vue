<script setup>
import { computed } from 'vue';
import { Flag } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import { priorityOf } from '@/config/taskStatus';

// FE3 (T20, T58): the priority as a flag in its traffic-light color
const props = defineProps({
  priority: { type: [Number, String], required: true },
  hideLabel: { type: Boolean, default: false },
});
const { t } = useI18n();
const info = computed(() => priorityOf(props.priority));
const label = computed(() => (info.value ? t(info.value.labelKey) : ''));
</script>

<template>
  <span
    v-if="info"
    class="ui-prio"
    :class="`prio-${info.tone}`"
    :role="hideLabel ? 'img' : undefined"
    :aria-label="hideLabel ? t('priority.named', { label }) : undefined"
  >
    <Flag :size="15" :stroke-width="2.25" aria-hidden="true" />
    <template v-if="!hideLabel">{{ label }}</template>
  </span>
</template>

<style scoped>
.ui-prio { display: inline-flex; align-items: center; gap: 4px; font: 600 var(--fs-xs) / 1 var(--font); }
.prio-low { color: var(--prio-low); }
.prio-mid { color: var(--prio-mid); }
.prio-high { color: var(--prio-high); }
.prio-urgent { color: var(--prio-urgent); }
</style>
