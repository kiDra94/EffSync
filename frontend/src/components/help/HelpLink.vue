<script setup>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { CircleHelp } from '@lucide/vue';
import { useHelpStore } from '@/stores/helpStore';

// #50 (DOCS_GOALS.md H4): "Hilfe", the manual's page for this screen, in a
// new tab. Until the help API answers, and when it can't, the start page.
const { t, locale } = useI18n();
const route = useRoute();
const help = useHelpStore();

onMounted(() => help.load());

const href = computed(() => help.urlFor(route?.name, locale.value));
</script>

<template>
  <a :href="href" target="_blank" rel="noopener" class="help-link" data-test="help">
    <CircleHelp aria-hidden="true" /><span class="help-link__label">{{ t('help.link') }}</span><span class="visually-hidden">{{ t('help.newTab') }}</span>
  </a>
</template>
