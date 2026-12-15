<script setup>
import { useId } from 'vue';

// FE3: a bordered section inside the sheet, named by its heading
defineProps({
  title: { type: String, required: true },
  level: { type: Number, default: 2 },
});
const headingId = `panel-${useId()}`;
</script>

<template>
  <section class="ui-panel" :aria-labelledby="headingId">
    <header class="ui-panel__head">
      <component :is="`h${level}`" :id="headingId" class="ui-panel__title"><slot name="title">{{ title }}</slot></component>
      <div v-if="$slots.actions" class="ui-panel__actions"><slot name="actions" /></div>
    </header>
    <slot />
  </section>
</template>

<style scoped>
.ui-panel { padding: var(--sp-5); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.ui-panel__head { display: flex; align-items: center; gap: var(--sp-2); margin-bottom: var(--sp-4); }
.ui-panel__title { margin: 0; font-size: var(--fs-lg); font-weight: 650; line-height: var(--lh-tight); color: var(--text); }
.ui-panel__actions { margin-left: auto; display: flex; gap: var(--sp-2); font-size: var(--fs-sm); font-weight: 600; }
@media (max-width: 900px) { .ui-panel { padding: var(--sp-4); } }
</style>
