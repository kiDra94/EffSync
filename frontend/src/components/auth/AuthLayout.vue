<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore';
import LanguageSwitch from '@/components/settings/LanguageSwitch.vue';
import ThemeToggle from '@/components/settings/ThemeToggle.vue';
import logoFull from '@/assets/logo-full.svg';

// #147 FE6 (frames 9-2, 8-2): the frame of the login and account pages: the
// full logo centered above the heading, language and theme top right (both
// only for this browser before login), the thesis line below the card
defineProps({
  title: { type: String, required: true },
  lead: { type: String, default: '' },
});

const { t } = useI18n();
// the 404 page is reachable signed in: there the choices are saved
const authStore = useAuthStore();
const local = computed(() => !authStore.isAuthenticated);
</script>

<template>
  <div class="auth-page ds">
    <header class="auth-page__top">
      <LanguageSwitch :local="local" />
      <ThemeToggle :local="local" />
    </header>
    <main class="auth-page__main">
      <div class="auth-card">
        <img :src="logoFull" alt="EffSync" class="auth-card__logo" width="168" height="168" />
        <h1 class="auth-card__title">{{ title }}</h1>
        <p v-if="lead" class="auth-card__lead">{{ lead }}</p>
        <slot />
        <div v-if="$slots.footer" class="auth-card__foot"><slot name="footer" /></div>
      </div>
    </main>
    <p class="auth-legal">{{ t('auth.legal') }}</p>
  </div>
</template>

<style scoped>
.auth-page {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100dvh;
  background: var(--bg-canvas);
  color: var(--text);
  font-family: var(--font);
}
.auth-page__top { display: flex; align-items: center; justify-content: flex-end; gap: var(--sp-3); padding: var(--sp-4); }
.auth-page__top :deep(svg) { width: 20px; height: 20px; stroke-width: 1.75; }
.auth-page__main { display: grid; place-items: center; padding: var(--sp-4); }
.auth-card {
  width: 100%;
  max-width: 420px;
  padding: var(--sp-6) var(--sp-8) var(--sp-8);
  border-radius: var(--r-sheet);
  background: var(--bg-sheet);
  box-shadow: var(--shadow-2);
}
/* the logo file has a lot of empty space around the mark */
.auth-card__logo { display: block; width: 168px; height: auto; margin: 0 auto calc(-1 * var(--sp-4)); }
.auth-card__title { margin: 0; font-size: var(--fs-2xl); font-weight: 650; text-align: center; }
.auth-card__lead { margin: 6px 0 var(--sp-6); color: var(--text-muted); text-align: center; }
.auth-card__foot { margin-top: var(--sp-6); color: var(--text-muted); font-size: var(--fs-sm); text-align: center; }
/* links in running text are underlined (frame 9-2) */
.auth-card__foot :slotted(a) { text-decoration: underline; text-underline-offset: 2px; }
.auth-legal { margin: 0; padding: var(--sp-4); color: var(--text-muted); font-size: var(--fs-xs); text-align: center; }

@media (max-width: 600px) {
  .auth-page__main { align-items: start; }
  .auth-card { padding: var(--sp-4) var(--sp-5) var(--sp-6); box-shadow: none; }
}
</style>
