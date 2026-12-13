<script setup>
import { ref, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore';
import { serverMessage, messageText } from '@/utils/serverMessage';
import AuthLayout from '@/components/auth/AuthLayout.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiPasswordInput from '@/components/ui/UiPasswordInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// FA-01, UC-01; #147 FE6: the backend's rules (CreateUserDto) as help and
// as attributes, its own messages when it still rejects something
const { t } = useI18n();
const authStore = useAuthStore();

const form = reactive({ firstname: '', lastname: '', username: '', email: '', password: '', confirm: '' });
const isLoading = ref(false);
// a message key, or a text from the server (decision L3)
const error = ref(null);
// #174 SR10: the account signs in once the mailed link confirms the address
const sentTo = ref('');

async function handleRegister() {
  if (form.password !== form.confirm) {
    error.value = { key: 'auth.error.mismatch' };
    return;
  }
  isLoading.value = true;
  error.value = null;
  try {
    const { firstname, lastname, username, email, password } = form;
    await authStore.register({ firstname, lastname, username, email, password });
    sentTo.value = email;
  } catch (err) {
    const text = serverMessage(err);
    error.value = text ? { text } : { key: 'auth.error.generic' };
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <AuthLayout v-if="sentTo" :title="t('auth.register.sentTitle')" :lead="t('auth.register.sentLead', { email: sentTo })">
    <p class="auth-form__ok" role="status" data-test="register-sent">{{ t('auth.register.sent') }}</p>
    <template #footer>
      <router-link :to="{ name: 'Login' }" class="auth-link">{{ t('auth.backToLogin') }}</router-link>
    </template>
  </AuthLayout>
  <AuthLayout v-else :title="t('auth.register.title')" :lead="t('auth.register.lead')">
    <form class="auth-form" @submit.prevent="handleRegister">
      <div class="auth-form__pair">
        <UiField v-slot="field" :label="t('auth.register.firstname')">
          <UiInput :id="field.id" v-model="form.firstname" name="firstname" required minlength="3" autocomplete="given-name" />
        </UiField>
        <UiField v-slot="field" :label="t('auth.register.lastname')">
          <UiInput :id="field.id" v-model="form.lastname" name="lastname" required minlength="3" autocomplete="family-name" />
        </UiField>
      </div>
      <UiField v-slot="field" :label="t('auth.register.username')" :help="t('auth.register.rule')">
        <UiInput :id="field.id" v-model="form.username" :described-by="field.describedBy" name="username" required
          minlength="7" maxlength="32" autocomplete="username" />
      </UiField>
      <UiField v-slot="field" :label="t('auth.register.email')">
        <UiInput :id="field.id" v-model="form.email" type="email" name="email" required autocomplete="email" />
      </UiField>
      <UiField v-slot="field" :label="t('auth.login.password')" :help="t('auth.register.rule')">
        <UiPasswordInput :id="field.id" v-model="form.password" :described-by="field.describedBy" name="password" required
          minlength="7" maxlength="32" autocomplete="new-password" />
      </UiField>
      <UiField v-slot="field" :label="t('auth.register.confirm')">
        <UiPasswordInput :id="field.id" v-model="form.confirm" name="confirm" required maxlength="32" autocomplete="new-password" />
      </UiField>
      <p v-if="error" class="auth-form__error" role="alert">{{ messageText(error, t) }}</p>
      <UiButton type="submit" variant="primary" block :loading="isLoading">{{ t('auth.register.submit') }}</UiButton>
    </form>
    <template #footer>
      {{ t('auth.register.haveAccount') }} <router-link :to="{ name: 'Login' }" class="auth-link">{{ t('auth.login.title') }}</router-link>
    </template>
  </AuthLayout>
</template>

<style scoped src="@/components/auth/auth-form.css"></style>
