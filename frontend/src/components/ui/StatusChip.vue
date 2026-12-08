<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { statusOf } from '@/config/taskStatus';
import './ui-chip.css';

// FE3 (decision I1): a task status as a colored chip
const props = defineProps({ status: { type: String, required: true } });
const { t } = useI18n();
const info = computed(() => statusOf(props.status));
</script>

<template>
  <span class="ui-tone-chip" :class="`tone-${info.tone}`">{{ t(info.labelKey) }}</span>
</template>
