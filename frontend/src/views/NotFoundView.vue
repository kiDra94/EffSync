<script setup>
import { useI18n } from 'vue-i18n';
import AuthLayout from '@/components/auth/AuthLayout.vue';

// #147 FE6: the 404 page in the frame of the account pages
const { t } = useI18n();
</script>

<template>
  <AuthLayout :title="t('notFound.title')" :lead="t('notFound.lead')">
    <router-link :to="{ name: 'Dashboard' }" class="not-found__back">{{ t('notFound.back') }}</router-link>
  </AuthLayout>
</template>

<style scoped>
.not-found__back {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  border-radius: var(--r-control);
  background: var(--primary);
  color: var(--text-on-primary);
  font-weight: 600;
  text-decoration: none;
}
.not-found__back:hover { background: var(--primary-hover); color: var(--text-on-primary); text-decoration: none; }
</style>
