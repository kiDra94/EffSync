<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Lock, LockOpen } from '@lucide/vue';
import { useTaskStore } from '@/stores/entities/taskStore';
import { useTaskValidation } from '@/composables/useTaskValidation';
import { serverMessage } from '@/utils/serverMessage';
import UiButton from '@/components/ui/UiButton.vue';
import UiField from '@/components/ui/UiField.vue';
import DeadlineField from '@/components/tasks/DeadlineField.vue';

// Feature #27: why a task is locked, and for its creator the unlock with a
// new deadline (Definition of done: out of TaskForm). #147 FE10: both
// languages, the deadline in local time (K5), messages inline, not alert()
const props = defineProps({
  task: { type: Object, required: true },
  canUnlock: { type: Boolean, default: false },
});
const emit = defineEmits(['unlocked']);
const { t } = useI18n();
const taskStore = useTaskStore();
const { validateDeadline, errors } = useTaskValidation();

const showForm = ref(false);
const newDeadline = ref('');
const saving = ref(false);
const error = ref('');

// written out, so check:i18n sees every key in use
const REASON_KEYS = { OVERDUE: 'lock.overdue', MANUAL: 'lock.manual' };
const reason = computed(() => {
  if (props.task.is_student_submission_locked) {
    const grade = props.task.student_submission_status?.latest_grade;
    return grade ? t('lock.gradedWith', { grade }) : t('lock.graded');
  }
  const key = REASON_KEYS[props.task.locked_reason];
  if (key) return t(key);
  return props.task.locked_reason || t('lock.system');
});

async function unlock() {
  error.value = '';
  if (!validateDeadline(newDeadline.value)) {
    error.value = t(errors.deadline);
    return;
  }
  saving.value = true;
  try {
    // the store reloads the tasks
    await taskStore.unlockWithDeadline(props.task.task_id, new Date(newDeadline.value).toISOString());
    showForm.value = false;
    newDeadline.value = '';
    emit('unlocked');
  } catch (e) {
    error.value = serverMessage(e) ?? t('lock.unlockError');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="lock-notice">
    <div class="lock-notice__bar">
      <Lock class="lock-notice__icon" aria-hidden="true" />
      <p class="lock-notice__reason"><strong>{{ t('lock.title') }}</strong> {{ reason }}</p>
      <UiButton v-if="canUnlock && !showForm" size="sm" data-test="unlock" @click="showForm = true">
        <LockOpen aria-hidden="true" />{{ t('lock.unlock') }}
      </UiButton>
    </div>
    <div v-if="showForm && canUnlock" class="lock-notice__form">
      <UiField v-slot="field" id="unlock-deadline" :label="t('lock.newDeadline')" :help="t('lock.newDeadlineHint')">
        <DeadlineField :id="field.id" v-model="newDeadline" :described-by="field.describedBy" />
      </UiField>
      <p v-if="error" class="lock-notice__error" role="alert">{{ error }}</p>
      <div class="lock-notice__actions">
        <UiButton size="sm" @click="showForm = false">{{ t('form.cancel') }}</UiButton>
        <UiButton size="sm" variant="primary" data-test="unlock-save" :loading="saving" @click="unlock">{{ t('lock.unlockSave') }}</UiButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lock-notice { display: grid; gap: var(--sp-3); padding: var(--sp-3); border-radius: var(--r-control); background: var(--st-soon-bg); color: var(--st-soon); }
.lock-notice__bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.lock-notice__icon { width: 18px; height: 18px; flex: none; }
.lock-notice__reason { flex: 1 1 200px; margin: 0; font-size: var(--fs-sm); }
.lock-notice__form { display: grid; gap: var(--sp-3); padding: var(--sp-3); border-radius: var(--r-control); background: var(--bg-sheet); color: var(--text); }
.lock-notice__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); }
.lock-notice__actions { display: flex; justify-content: flex-end; gap: var(--sp-2); }
</style>
