<script setup>
import TemplateCard from './TemplateCard.vue';

// T110: the templates as cards; #147 FE13 (the empty state is the page's)
defineProps({
  templates: { type: Array, default: () => [] },
});
const emit = defineEmits(['edit', 'delete']);
</script>

<template>
  <ul class="template-list">
    <TemplateCard v-for="template in templates" :key="template.template_id" :template="template"
      @edit="emit('edit', $event)" @delete="emit('delete', $event)" />
  </ul>
</template>

<style scoped>
.template-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: var(--sp-3); margin: 0; padding: 0; list-style: none; }
</style>
