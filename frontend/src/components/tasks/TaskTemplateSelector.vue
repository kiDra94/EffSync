<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTemplateStore } from '@/stores/entities/templateStore';
import UiField from '@/components/ui/UiField.vue';
import '@/components/ui/ui-control.css';

// T110 (M18, decision H2): a template fills in title and description.
// #147 FE10: a UiField in both languages
const emit = defineEmits(['templateSelected']);
const { t } = useI18n();
const templateStore = useTemplateStore();
const selectedTemplateId = ref(null);

const templates = computed(() => templateStore.templates || []);
const selectedTemplate = computed(() => templates.value.find((tpl) => tpl.template_id === selectedTemplateId.value));

onMounted(() => templateStore.getTemplates());

// "Keine Vorlage" is a choice too: null drops the template link (M18)
const applyTemplate = () => emit('templateSelected', selectedTemplate.value ?? null);
</script>

<template>
  <UiField v-slot="field" id="template-select" :label="t('template.label')" :help="selectedTemplate?.description || ''">
    <select :id="field.id" v-model="selectedTemplateId" class="ui-control" :aria-describedby="field.describedBy" @change="applyTemplate">
      <option :value="null">{{ t('template.none') }}</option>
      <option v-for="template in templates" :key="template.template_id" :value="template.template_id">{{ template.name }}</option>
    </select>
  </UiField>
</template>
