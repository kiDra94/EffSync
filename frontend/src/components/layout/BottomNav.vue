<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Menu } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { navigation, PHONE_TABS } from '@/config/navigation';

// #147 FE5 (decision Q12): below 900 px the four main areas and "Mehr"
defineProps({ moreOpen: { type: Boolean, default: false } });
defineEmits(['more']);

const { t } = useI18n();
const authStore = useAuthStore();
const tabs = computed(() => {
  const items = navigation(authStore.userRole).flatMap((group) => group.items);
  return PHONE_TABS.map((id) => items.find((item) => item.id === id));
});
</script>

<template>
  <nav class="bottom-nav ds" :aria-label="t('nav.phone')">
    <router-link v-for="tab in tabs" :key="tab.id" :to="tab.to" class="bottom-nav__item">
      <span class="bottom-nav__pill"><component :is="tab.icon" aria-hidden="true" /></span>{{ t(tab.labelKey) }}
    </router-link>
    <button type="button" class="bottom-nav__item" data-test="more" aria-haspopup="dialog" :aria-expanded="moreOpen"
      @click="$emit('more')">
      <span class="bottom-nav__pill"><Menu aria-hidden="true" /></span>{{ t('nav.more') }}
    </button>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 20;
  display: none;
  grid-template-columns: repeat(5, 1fr);
  height: calc(64px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 1px solid var(--border);
  background: var(--bg-sheet);
}
.bottom-nav__item {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 2px;
  min-width: 0;
  border: 0;
  background: none;
  color: var(--text-muted);
  font: 600 11px var(--font);
  text-decoration: none;
  cursor: pointer;
}
.bottom-nav__item:hover { color: var(--text-2); text-decoration: none; }
.bottom-nav__pill { display: grid; place-items: center; width: 56px; height: 30px; border-radius: var(--r-full); }
.bottom-nav__pill svg { width: 20px; height: 20px; stroke-width: 1.75; }
.bottom-nav__item.router-link-active { color: var(--primary-text); }
.bottom-nav__item.router-link-active .bottom-nav__pill { background: var(--primary-subtle); }

@media (max-width: 900px) {
  .bottom-nav { display: grid; }
}
</style>
