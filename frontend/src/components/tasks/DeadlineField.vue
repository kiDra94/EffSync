<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useNow } from '@/composables/useNow';
import { remaining, formatRemaining } from '@/utils/remaining';
import '@/components/ui/ui-control.css';

// #147 FE10: the deadline as a date and a required time, in local time
// (decision K5), with the live hint of P3 (08_…:282, F10): how much time is
// left, red once it's past. The value is "YYYY-MM-DDTHH:mm", or only the date
// while the time is missing (the form then asks for it).
const props = defineProps({
  modelValue: { type: String, default: '' },
  id: { type: String, default: undefined },
  invalid: { type: Boolean, default: false },
  describedBy: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
  now: { type: Date, default: null },
});
const emit = defineEmits(['update:modelValue']);
const { t } = useI18n();
const clock = useNow();

// both parts are kept here: a time typed before the date (or a date cleared
// for a moment) must not drop the other part (FE10 review)
const date = ref('');
const time = ref('');
watch(() => props.modelValue, (value) => {
  // '' comes from here only while the date is empty; with a date it's a reset
  if (!value) {
    if (date.value) [date.value, time.value] = ['', ''];
    return;
  }
  const [d, tm = ''] = value.split('T');
  date.value = d.slice(0, 10);
  time.value = tm.slice(0, 5);
}, { immediate: true });
function update(part, value) {
  if (part === 'date') date.value = value;
  else time.value = value;
  emit('update:modelValue', date.value ? (time.value ? `${date.value}T${time.value}` : date.value) : '');
}

const left = computed(() => (date.value && time.value ? remaining(new Date(`${date.value}T${time.value}`), props.now ?? clock.value) : null));
const hint = computed(() => left.value && (left.value.past
  ? t('deadline.hintPast', { time: formatRemaining(left.value, t) })
  : t('deadline.hintLeft', { time: formatRemaining(left.value, t) })));
</script>

<template>
  <div class="deadline-field">
    <div class="deadline-field__inputs">
      <input :id="id" type="date" class="ui-control" :value="date" :disabled="disabled"
        :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedBy"
        @input="update('date', $event.target.value)" />
      <input type="time" class="ui-control deadline-field__time" :value="time" :disabled="disabled" :aria-label="t('deadline.time')"
        :aria-invalid="invalid ? 'true' : undefined" :aria-describedby="describedBy"
        @input="update('time', $event.target.value)" />
    </div>
    <p v-if="hint" class="deadline-field__hint num" :class="{ 'is-past': left.past }" aria-live="polite">{{ hint }}</p>
  </div>
</template>

<style scoped>
.deadline-field { display: grid; gap: 6px; }
.deadline-field__inputs { display: grid; grid-template-columns: minmax(0, 1fr) 120px; gap: var(--sp-2); }
.deadline-field__hint { margin: 0; color: var(--st-soon); font-size: var(--fs-sm); font-weight: 600; }
.deadline-field__hint.is-past { color: var(--st-overdue); }
</style>
