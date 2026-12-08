<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Plus, X } from '@lucide/vue';
import '@/components/ui/ui-control.css';

// T105: one node of the completion rule: a group (operator) or a subtask
// (leaf); groups nest. #147 FE10: both languages, the design tokens
defineOptions({ name: 'RuleNode' });
const props = defineProps({
  node: { type: Object, required: true },
  subtasks: { type: Array, required: true },
  // the outermost group: its remove empties the whole rule
  root: { type: Boolean, default: false },
});
const emit = defineEmits(['update', 'remove']);
const { t } = useI18n();

// one-way: the node shows props.node and sends every change as a new tree
// (local copies lost a sibling's change, FE10)
const change = (patch) => emit('update', { ...props.node, ...patch });
const operands = () => props.node.operands ?? [];

// written out, so check:i18n sees every key in use
const OPERATORS = computed(() => [
  { id: 'AND', label: t('ruleBuilder.op.AND') },
  { id: 'OR', label: t('ruleBuilder.op.OR') },
  { id: 'XOR', label: t('ruleBuilder.op.XOR') },
  { id: 'NOT', label: t('ruleBuilder.op.NOT') },
]);

function addOperand(type) {
  change({ operands: [...operands(), type === 'leaf' ? { type: 'leaf', task_id: null } : { type: 'operator', operator: 'AND', operands: [] }] });
}
function updateOperand(index, value) {
  change({ operands: operands().map((operand, i) => (i === index ? value : operand)) });
}
function removeOperand(index) {
  change({ operands: operands().filter((_, i) => i !== index) });
}
const taskValue = (value) => (value === '' ? null : Number(value));
</script>

<template>
  <div class="rule-node" :class="`rule-node--${node.type}`">
    <template v-if="node.type === 'operator'">
      <div class="rule-node__operator">
        <select :value="node.operator" class="ui-control" :aria-label="t('ruleBuilder.operator')" @change="change({ operator: $event.target.value })">
          <option v-for="op in OPERATORS" :key="op.id" :value="op.id">{{ op.label }}</option>
        </select>
        <button type="button" class="rule-node__add" data-test="add-task" @click="addOperand('leaf')"><Plus aria-hidden="true" />{{ t('ruleBuilder.addTask') }}</button>
        <button type="button" class="rule-node__add" data-test="add-group" @click="addOperand('operator')"><Plus aria-hidden="true" />{{ t('ruleBuilder.addGroup') }}</button>
        <button type="button" class="rule-node__remove" :aria-label="root ? t('ruleBuilder.removeRule') : t('ruleBuilder.removeGroup')"
          :title="root ? t('ruleBuilder.removeRule') : t('ruleBuilder.removeGroup')" @click="emit('remove')"><X aria-hidden="true" /></button>
      </div>
      <div v-if="node.operands?.length" class="rule-node__operands">
        <RuleNode v-for="(operand, index) in node.operands" :key="index" :node="operand" :subtasks="subtasks"
          @update="updateOperand(index, $event)" @remove="removeOperand(index)" />
      </div>
      <p v-else class="rule-node__empty">{{ t('ruleBuilder.emptyGroup') }}</p>
    </template>
    <div v-else-if="node.type === 'leaf'" class="rule-node__task">
      <select :value="node.task_id ?? ''" class="ui-control" :aria-label="t('ruleBuilder.subtask')" @change="change({ task_id: taskValue($event.target.value) })">
        <option value="">{{ t('ruleBuilder.pickTask') }}</option>
        <option v-for="task in subtasks" :key="task.task_id ?? task.id" :value="String(task.task_id ?? task.id)">{{ task.title }}</option>
      </select>
      <button type="button" class="rule-node__remove" :aria-label="t('ruleBuilder.removeTask')" :title="t('ruleBuilder.removeTask')" @click="emit('remove')">
        <X aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.rule-node--operator { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-2); padding: var(--sp-3); border: 1px solid var(--border); border-left: 3px solid var(--primary); border-radius: var(--r-control); background: var(--bg-sheet); }
.rule-node__operator, .rule-node__task { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); }
.rule-node { min-width: 0; }
/* a select is as wide as its longest option unless it may shrink (FE10, 320 px) */
.rule-node__operator select, .rule-node__task select { flex: 1 1 200px; width: auto; min-width: 0; }
.rule-node__operands { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-2); padding-left: var(--sp-3); }
.rule-node__empty { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.rule-node__add { display: inline-flex; align-items: center; gap: 4px; height: 36px; padding: 0 var(--sp-3); border: 1px solid var(--border-strong); border-radius: var(--r-control); background: var(--bg-sheet); color: var(--text); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.rule-node__add:hover { background: var(--bg-hover); }
.rule-node__add svg { width: 14px; height: 14px; }
.rule-node__remove { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-muted); cursor: pointer; }
.rule-node__remove:hover { background: var(--st-overdue-bg); color: var(--st-overdue); }
.rule-node__remove svg { width: 16px; height: 16px; }
</style>
