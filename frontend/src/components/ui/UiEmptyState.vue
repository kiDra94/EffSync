<script setup>
// #147 FE13: an empty list that says what belongs here and how to start
// ("Noch keine Notizen. Halte deinen ersten Gedanken fest."), with an action
defineProps({
  icon: { type: [Object, Function], default: null },
  title: { type: String, required: true },
  text: { type: String, default: '' },
});
</script>

<template>
  <div class="ui-empty">
    <span v-if="icon" class="ui-empty__icon" aria-hidden="true"><component :is="icon" /></span>
    <p class="ui-empty__title">{{ title }}</p>
    <p v-if="text" class="ui-empty__text">{{ text }}</p>
    <div v-if="$slots.default" class="ui-empty__action"><slot /></div>
  </div>
</template>

<style scoped>
.ui-empty { display: grid; justify-items: center; gap: var(--sp-2); padding: var(--sp-8) var(--sp-4); text-align: center; }
.ui-empty__icon { display: grid; place-items: center; width: 48px; height: 48px; margin-bottom: var(--sp-1); border-radius: var(--r-full); background: var(--primary-subtle); color: var(--primary-text); }
.ui-empty__icon svg { width: 24px; height: 24px; }
.ui-empty__title { margin: 0; font-size: var(--fs-lg); font-weight: 650; }
.ui-empty__text { max-width: 44ch; margin: 0; color: var(--text-muted); }
.ui-empty__action { margin-top: var(--sp-2); }
</style>
