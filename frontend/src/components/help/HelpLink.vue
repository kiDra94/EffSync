<script setup>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { CircleHelp } from '@lucide/vue';
import { useHelpStore } from '@/stores/helpStore';

// #50 (DOCS_GOALS.md H4): "Hilfe", the manual's page for this screen, in a
// new tab. Until the help API answers, and when it can't, the start page.
// `icon`: only the icon, as a round button next to the notifications in the
// top bar; the name stays for screen readers and as a tooltip.
const props = defineProps({
  icon: { type: Boolean, default: false },
});
const { t, locale } = useI18n();
const route = useRoute();
const help = useHelpStore();

onMounted(() => help.load());

const href = computed(() => help.urlFor(route?.name, locale.value));
</script>

<template>
  <a :href="href" target="_blank" rel="noopener" class="help-link" :class="{ 'help-link--icon': props.icon }"
    :title="props.icon ? t('help.link') : undefined" data-test="help">
    <CircleHelp aria-hidden="true" /><span class="help-link__label" :class="{ 'visually-hidden': props.icon }">{{ t('help.link') }}</span><span class="visually-hidden">{{ t('help.newTab') }}</span>
  </a>
</template>

<style scoped>
/* the same round button as UiIconButton, as a link: it opens a page */
.help-link--icon {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--r-full);
  color: var(--text-2);
  text-decoration: none;
  transition: background-color var(--dur-fast) var(--ease-out);
}
.help-link--icon:hover { background: var(--bg-hover); text-decoration: none; }
.help-link--icon:active { background: var(--bg-pressed); }
.help-link--icon :deep(.lucide) { width: 20px; height: 20px; }
@media (max-width: 900px) {
  /* touch targets on phones */
  .help-link--icon { width: 44px; height: 44px; }
}
</style>
