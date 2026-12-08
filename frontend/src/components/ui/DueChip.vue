<script setup>
import { computed } from 'vue';
import { TriangleExclamationPoint, ClockExclamationPoint } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import { dueLabel } from '@/utils/dueLabel';
import { useNow } from '@/composables/useNow';
import './ui-chip.css';

// FE3 (usability point P2): how urgent a deadline is, or nothing
const props = defineProps({
  deadline: { type: [String, Date, null], default: null },
  done: { type: Boolean, default: false },
  // for tests and screenshots; the current time otherwise
  now: { type: Date, default: null },
});
// the shared clock, so the chip changes after midnight while the view stays open
const { t } = useI18n();
const clock = props.now ? null : useNow();
const label = computed(() => dueLabel(props.deadline, { now: props.now ?? clock.value, done: props.done }));
</script>

<template>
  <span v-if="label" class="ui-tone-chip" :class="`tone-${label.tone}`">
    <component :is="label.icon === 'alert' ? TriangleExclamationPoint : ClockExclamationPoint" aria-hidden="true" />{{ t(label.key, label.n ?? 0) }}
  </span>
</template>
