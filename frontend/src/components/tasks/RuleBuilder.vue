<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { GitFork } from '@lucide/vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiButton from '@/components/ui/UiButton.vue';
import RuleNode from './RuleNode.vue';

// T105 (07_…:161-164): the completion rule over the subtasks, AND/OR/XOR/NOT
// at any depth, sent as a JSON tree; with auto-complete the backend completes
// the task once the rule holds. #147 FE10: a UiDialog in both languages
const props = defineProps({
  taskId: { type: [Number, String], required: true },
  initialRule: { type: [Object, String], default: null },
  initialAutoComplete: { type: Boolean, default: false },
  subtasks: { type: Array, required: true },
  // #147 FE17: why the save failed; the builder stays open with it
  error: { type: String, default: '' },
});
const emit = defineEmits(['save', 'close']);
const { t } = useI18n();

const parse = (value) => (typeof value === 'string' ? JSON.parse(value) : { ...value });
const localRule = ref(props.initialRule ? parse(props.initialRule) : null);
const localAutoComplete = ref(props.initialAutoComplete);

function startRule() {
  localRule.value = { type: 'operator', operator: 'AND', operands: [] };
}

// a rule with conditions is removed only after an inline "sure?" (FE10 review)
const confirmingRemove = ref(false);
function removeRule() {
  if (localRule.value?.operands?.length && !confirmingRemove.value) {
    confirmingRemove.value = true;
    return;
  }
  confirmingRemove.value = false;
  localRule.value = null;
  localAutoComplete.value = false;
}

// every group has operands, every task slot a task
const valid = (node) => (node.type === 'leaf'
  ? node.task_id != null
  : node.type === 'operator' && node.operands?.length > 0 && node.operands.every(valid));
const isRuleValid = computed(() => Boolean(localRule.value) && valid(localRule.value));

function saveRule() {
  if (isRuleValid.value) emit('save', { rule: localRule.value, autoComplete: localAutoComplete.value });
}
</script>

<template>
  <UiDialog :open="true" :title="t('ruleBuilder.title')" size="lg" @update:open="emit('close')">
    <div class="rule-builder">
      <p class="rule-builder__lead">{{ t('ruleBuilder.lead') }}</p>
      <div v-if="!localRule" class="rule-builder__empty">
        <GitFork aria-hidden="true" />
        <p>{{ t('ruleBuilder.none') }}</p>
        <UiButton variant="primary" data-test="start-rule" @click="startRule">{{ t('ruleBuilder.start') }}</UiButton>
      </div>
      <template v-else>
        <div v-if="confirmingRemove" class="rule-builder__confirm" role="alert">
          <p>{{ t('ruleBuilder.confirmRemove') }}</p>
          <UiButton size="sm" data-test="keep-rule" @click="confirmingRemove = false">{{ t('ruleBuilder.keep') }}</UiButton>
          <UiButton size="sm" variant="danger" data-test="confirm-remove-rule" @click="removeRule">{{ t('ruleBuilder.removeRule') }}</UiButton>
        </div>
        <RuleNode :node="localRule" :subtasks="subtasks" root @update="localRule = $event" @remove="removeRule" />
        <label class="rule-builder__auto">
          <input v-model="localAutoComplete" type="checkbox" />
          <span>{{ t('ruleBuilder.auto') }}<small>{{ t('ruleBuilder.autoHint') }}</small></span>
        </label>
      </template>
      <details class="rule-builder__help">
        <summary>{{ t('ruleBuilder.helpTitle') }}</summary>
        <ul>
          <li>{{ t('ruleBuilder.help.AND') }}</li>
          <li>{{ t('ruleBuilder.help.OR') }}</li>
          <li>{{ t('ruleBuilder.help.XOR') }}</li>
          <li>{{ t('ruleBuilder.help.NOT') }}</li>
        </ul>
        <p>{{ t('ruleBuilder.example') }}</p>
      </details>
      <p v-if="error" class="rule-builder__error" role="alert">{{ error }}</p>
    </div>
    <template #footer>
      <UiButton data-test="cancel" @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton variant="primary" data-test="save-rule" :disabled="!isRuleValid" @click="saveRule">{{ t('form.save') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.rule-builder { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); }
.rule-builder__lead { margin: 0; color: var(--text-2); }
.rule-builder__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); }
.rule-builder__confirm { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); padding: var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); }
.rule-builder__confirm p { flex: 1 1 160px; margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
.rule-builder__empty { display: grid; justify-items: center; gap: var(--sp-2); padding: var(--sp-6); border: 1px dashed var(--border-strong); border-radius: var(--r-card); color: var(--text-muted); }
.rule-builder__empty p { margin: 0; }
.rule-builder__empty svg { width: 28px; height: 28px; }
.rule-builder__auto { display: flex; gap: var(--sp-3); align-items: flex-start; padding: var(--sp-3); border-radius: var(--r-control); background: var(--bg-subtle); cursor: pointer; }
.rule-builder__auto input { width: 18px; height: 18px; margin-top: 2px; accent-color: var(--primary); }
.rule-builder__auto span { display: grid; gap: 2px; font-weight: 600; }
.rule-builder__auto small { color: var(--text-muted); font-size: var(--fs-xs); font-weight: 400; }
.rule-builder__help { color: var(--text-2); font-size: var(--fs-sm); }
.rule-builder__help summary { color: var(--primary-text); font-weight: 600; cursor: pointer; }
.rule-builder__help ul { margin: var(--sp-2) 0; padding-left: var(--sp-5); }
.rule-builder__help p { margin: 0; }
</style>
