<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { AlarmClock, CircleCheck, CalendarOff } from '@lucide/vue';
import { useNow } from '@/composables/useNow';
import { remaining, formatRemaining } from '@/utils/remaining';
import { formatDeadline, dueLabel } from '@/utils/dueLabel';

// #147 FE9 (frame 6-2), P3 (08_…:282, F10): the time left until the deadline
// and the date; yellow when it's close, red when it's past
const props = defineProps({
  deadline: { type: [String, Date, null], default: null },
  done: { type: Boolean, default: false },
  now: { type: Date, default: null },
});

const { t, locale } = useI18n();
const clock = useNow();

const left = computed(() => remaining(props.deadline, props.now ?? clock.value));
// the due chip's day boundaries (calendar days); yellow where it warns, red
// once past (frame 6-2 shows "Noch 1 Tag" in yellow)
const tone = computed(() => {
  if (!props.deadline) return 'none';
  if (props.done) return 'done';
  if (left.value.past) return 'overdue';
  return dueLabel(props.deadline, { now: props.now ?? clock.value }) ? 'soon' : 'calm';
});
const headline = computed(() => {
  if (tone.value === 'done') return t('deadline.done');
  if (left.value.past) {
    // the due chip's count of calendar days and its key (German needs the
    // dative: "seit 2 Tagen"); below a day the hours and minutes
    const chip = dueLabel(props.deadline, { now: props.now ?? clock.value });
    return chip?.key === 'due.overdueDays' ? t(chip.key, chip.n) : t('deadline.overdue', { time: formatRemaining(left.value, t) });
  }
  return t('deadline.left', { time: formatRemaining(left.value, t) });
});
</script>

<template>
  <div class="deadline" :class="`deadline--${tone}`">
    <template v-if="deadline">
      <component :is="tone === 'done' ? CircleCheck : AlarmClock" class="deadline__icon" aria-hidden="true" />
      <div>
        <p class="deadline__left num">{{ headline }}</p>
        <p class="deadline__date num">{{ t('deadline.date', { date: formatDeadline(deadline, locale) }) }}</p>
      </div>
    </template>
    <template v-else>
      <CalendarOff class="deadline__icon" aria-hidden="true" /><p class="deadline__left">{{ t('due.none') }}</p>
    </template>
  </div>
</template>

<style scoped>
.deadline { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-4) var(--sp-5); border-radius: var(--r-card); }
.deadline p { margin: 0; }
.deadline__icon { flex: none; width: 20px; height: 20px; stroke-width: 1.75; }
.deadline__left { font-size: var(--fs-lg); font-weight: 650; }
.deadline__date { font-weight: 600; }
.deadline--soon { background: var(--st-soon-bg); color: var(--st-soon); }
.deadline--overdue { background: var(--st-overdue-bg); color: var(--st-overdue); }
.deadline--calm, .deadline--none { background: var(--bg-subtle); color: var(--text-2); }
.deadline--done { background: var(--st-done-bg); color: var(--st-done); }
</style>
