<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import de from '@app-locales/de.json';
import en from '@app-locales/en.json';
import { appLabel } from './appLabel';

// <Ui k="nav.tasks" />: the app's label in the page's language (H5)
const props = defineProps<{ k: string; p?: Record<string, string | number> }>();
const { lang } = useData();
const text = computed(() => appLabel(lang.value.startsWith('en') ? en : de, props.k, props.p));
// a button, tab or field name is a chip; a whole sentence of the app (a hint,
// an error message) reads as part of the text
const sentence = computed(() => /[.!?:]$/.test(text.value.trim()) && text.value.trim().split(/\s+/).length > 3);
</script>

<template>
  <span :class="sentence ? 'ui-text' : 'ui-label'">{{ text }}</span>
</template>
