<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { GitFork, Plus } from '@lucide/vue';
import { ruleText } from '@/utils/ruleText';
import UiAvatar from '@/components/ui/UiAvatar.vue';

// #147 FE9 (frame 6-2): the project's subtasks with their ticks (T100: only
// from 100 %) and its completion rule written out (T105), "Regel bearbeiten"
// opens the RuleBuilder
const props = defineProps({
  task: { type: Object, required: true },
  tasks: { type: Array, default: () => [] },
  people: { type: Object, default: () => ({}) },
  canEdit: { type: Boolean, default: false },
  // #174 SR5: ticking is a status change, which every participant may make
  canTick: { type: Boolean, default: false },
});
const emit = defineEmits(['move', 'rule', 'add']);
const { t } = useI18n();

const subtasks = computed(() => props.tasks.filter((t) => t.parent_task_id === props.task.task_id));
const done = computed(() => subtasks.value.filter((s) => s.status === 'COMPLETED').length);
const rule = computed(() => {
  const value = props.task.completion_rule;
  if (!value) return null;
  try { return typeof value === 'string' ? JSON.parse(value) : value; } catch { return null; }
});
const canTick = (sub) => props.canTick && (sub.status === 'COMPLETED' || (sub.progress ?? 0) >= 100);

// the box shows the data: a refused move leaves it as it was
function tick(event, sub) {
  const wanted = event.target.checked;
  event.target.checked = sub.status === 'COMPLETED';
  emit('move', sub, wanted ? 'COMPLETED' : 'TODO');
}
</script>

<template>
  <section class="subtasks">
    <header class="subtasks__head">
      <h3>{{ t('detail.subtasks') }} <span class="num">{{ done }}/{{ subtasks.length }}</span></h3>
      <button v-if="canEdit" type="button" class="subtasks__add" data-test="add-subtask" @click="emit('add')">
        <Plus aria-hidden="true" />{{ t('detail.addSubtask') }}
      </button>
    </header>
    <p v-if="subtasks.length === 0" class="subtasks__empty">{{ t('detail.noSubtasks') }}</p>
    <template v-else>
      <div class="subtasks__rule">
        <GitFork aria-hidden="true" />
        <div class="subtasks__rule-text">
          <template v-if="rule">
            <span>{{ task.auto_complete ? t('detail.autoDone') : t('detail.doneWhen') }}</span>
            <b>{{ ruleText(rule, tasks, t) }}</b>
          </template>
          <span v-else>{{ t('detail.noRule') }}</span>
        </div>
        <button v-if="canEdit" type="button" class="subtasks__link" data-test="edit-rule" @click="emit('rule')">
          {{ rule ? t('detail.editRule') : t('detail.setRule') }}
        </button>
      </div>
      <ul class="subtasks__list">
        <li v-for="sub in subtasks" :key="sub.task_id" class="subtasks__item" :class="{ 'is-done': sub.status === 'COMPLETED' }">
          <label class="subtasks__check">
            <input type="checkbox" :checked="sub.status === 'COMPLETED'" :disabled="!canTick(sub)"
              :title="canTick(sub) || !canEdit ? undefined : t('board.needs100')" @change="tick($event, sub)" />
            <span>{{ sub.title }}</span>
          </label>
          <UiAvatar v-if="sub.assigned_to && people[sub.assigned_to]" :name="people[sub.assigned_to]" size="sm" />
        </li>
      </ul>
    </template>
  </section>
</template>

<style scoped>
.subtasks { display: grid; gap: var(--sp-3); }
.subtasks__head { display: flex; align-items: center; gap: var(--sp-2); }
.subtasks__head h3 { margin: 0; font-size: var(--fs-md); font-weight: 650; }
.subtasks__head h3 span { margin-left: 4px; color: var(--text-muted); font-weight: 500; }
.subtasks__add, .subtasks__link { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; padding: 4px var(--sp-2); border: 0; border-radius: var(--r-control); background: none; color: var(--primary-text); font: 600 var(--fs-sm) var(--font); white-space: nowrap; cursor: pointer; }
.subtasks__add:hover, .subtasks__link:hover { background: var(--bg-hover); }
.subtasks__add svg { width: 16px; height: 16px; }
.subtasks__empty { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.subtasks__rule { display: flex; align-items: flex-start; gap: var(--sp-2); padding: var(--sp-3); border-radius: var(--r-control); background: var(--bg-subtle); font-size: var(--fs-sm); }
.subtasks__rule > svg { flex: none; width: 16px; height: 16px; margin-top: 2px; color: var(--text-2); }
.subtasks__rule-text { display: grid; gap: 2px; min-width: 0; color: var(--text-2); }
.subtasks__rule-text b { color: var(--text); font-weight: 600; overflow-wrap: anywhere; }
.subtasks__list { margin: 0; padding: 0; list-style: none; }
.subtasks__item { display: flex; align-items: center; gap: var(--sp-2); min-height: 44px; border-bottom: 1px solid var(--border); }
.subtasks__item:last-child { border-bottom: 0; }
.subtasks__check { display: flex; flex: 1; align-items: center; gap: var(--sp-3); min-width: 0; cursor: pointer; }
.subtasks__check input { flex: none; width: 18px; height: 18px; accent-color: var(--st-done); }
.subtasks__item.is-done .subtasks__check span { color: var(--text-muted); text-decoration: line-through; }
</style>
