<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { LogIn } from '@lucide/vue';
import { API_URL } from '@/config/urls';
import { useAuthStore } from '@/stores/authStore';
import AuthLayout from '@/components/auth/AuthLayout.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// FA-07: the reset link by e-mail, or the reset through Google; #147 FE6
const { t } = useI18n();
const authStore = useAuthStore();
const email = ref('');
const isLoading = ref(false);
const sent = ref(false);
const failed = ref(false);

async function handleReset() {
  isLoading.value = true;
  failed.value = false;
  sent.value = false;
  try {
    await authStore.requestPasswordReset(email.value);
    sent.value = true;
  } catch {
    failed.value = true;
  } finally {
    isLoading.value = false;
  }
}

function handleGoogleReset() {
  window.location.href = `${API_URL}/auth/google/reset-password`;
}
</script>

<template>
  <AuthLayout :title="t('auth.forgot.title')" :lead="t('auth.forgot.lead')">
    <form class="auth-form" @submit.prevent="handleReset">
      <UiField v-slot="field" :label="t('auth.register.email')">
        <UiInput :id="field.id" v-model="email" type="email" required autocomplete="email" />
      </UiField>
      <p v-if="failed" class="auth-form__error" role="alert">{{ t('auth.error.later') }}</p>
      <p v-if="sent" class="auth-form__ok" role="status">{{ t('auth.forgot.sent') }}</p>
      <UiButton type="submit" variant="primary" block :loading="isLoading">{{ t('auth.forgot.submit') }}</UiButton>
    </form>
    <div class="auth-or">{{ t('auth.or') }}</div>
    <!-- I3: without the Google logo -->
    <UiButton data-test="google" block @click="handleGoogleReset"><template #icon><LogIn aria-hidden="true" /></template>{{ t('auth.forgot.google') }}</UiButton>
    <template #footer>
      <router-link :to="{ name: 'Login' }" class="auth-link">{{ t('auth.backToLogin') }}</router-link>
    </template>
  </AuthLayout>
</template>

<style scoped src="@/components/auth/auth-form.css"></style>
