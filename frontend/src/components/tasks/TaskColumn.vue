<script setup>
import { useI18n } from 'vue-i18n';
import { Plus } from '@lucide/vue';
import UiIconButton from '@/components/ui/UiIconButton.vue';
import '@/components/ui/ui-chip.css';

// #147 FE8 (frame 3-2): one status column; data-status names it as a drop target
const props = defineProps({
  status: { type: Object, required: true },
  count: { type: Number, required: true },
  over: { type: Boolean, default: false },
  // "Aufgabe hinzufügen" under the column (Offen)
  addLink: { type: Boolean, default: false },
});
const emit = defineEmits(['add']);
const { t } = useI18n();
</script>

<template>
  <section :id="`column-${status.id}`" class="column" :class="[`column--${status.tone}`, { 'is-over': over }]"
    :data-status="status.id" :aria-label="t('board.column', { status: t(status.labelKey), n: count })">
    <header class="column__head">
      <span class="ui-tone-chip" :class="`tone-${status.tone}`">{{ t(status.labelKey) }}</span>
      <span class="column__count num">{{ count }}</span>
      <UiIconButton class="column__add" size="sm" :label="t('board.addIn', { status: t(status.labelKey) })" @click="emit('add', props.status.id)">
        <Plus aria-hidden="true" />
      </UiIconButton>
    </header>
    <div class="column__cards">
      <slot />
      <p v-if="count === 0" class="column__empty">{{ over ? t('board.dropHere') : t('board.empty') }}</p>
    </div>
    <button v-if="addLink" type="button" class="column__new" @click="emit('add', props.status.id)">
      <Plus aria-hidden="true" />{{ t('board.add') }}
    </button>
  </section>
</template>

<style scoped>
.column {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
  padding: var(--sp-2) var(--sp-2) var(--sp-3);
  border: 2px solid transparent;
  border-radius: var(--r-card);
  background: var(--bg-subtle);
  scroll-margin-top: 120px;
  transition: border-color var(--dur-fast), background-color var(--dur-fast);
}
.column.is-over { border-color: var(--primary); background: var(--primary-subtle); }
.column__head { display: flex; align-items: center; gap: var(--sp-2); padding: var(--sp-1) var(--sp-2) 0; }
.column__count { color: var(--text-muted); font-size: var(--fs-sm); font-weight: 600; }
.column__add { margin-left: auto; }
.column__add :deep(svg) { width: 18px; height: 18px; }
.column__cards { display: grid; gap: var(--sp-2); }
.column__empty { margin: 0; padding: var(--sp-4) var(--sp-2); border: 1px dashed var(--border-strong); border-radius: var(--r-control); color: var(--text-muted); font-size: var(--fs-sm); text-align: center; }
.column__new { display: inline-flex; align-items: center; gap: var(--sp-2); padding: var(--sp-2); border: 0; border-radius: var(--r-control); background: none; color: var(--text-2); font: 500 var(--fs-sm) var(--font); cursor: pointer; }
.column__new:hover { background: var(--bg-hover); }
.column__new svg { width: 16px; height: 16px; }
</style>
