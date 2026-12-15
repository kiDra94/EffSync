<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { LogIn } from '@lucide/vue';
import { API_URL } from '@/config/urls';
import { useAuthStore } from '@/stores/authStore';
import { serverMessage, messageText } from '@/utils/serverMessage';
import { withoutKeys } from '@/utils/withoutKeys';
import AuthLayout from '@/components/auth/AuthLayout.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiPasswordInput from '@/components/ui/UiPasswordInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// FA-01, FA-04 (Google), FA-06 and UC-01b (the 2FA code); #147 FE6 (frames 9-2, 8-2)
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// identifier: username or e-mail address (T49)
const credentials = reactive({ identifier: '', password: '' });
// a message key, or a text from the server (decision L3)
const error = ref(null);
const isLoading = ref(false);
// UC-01b (M32): after the password, the code of the authenticator app
const challengeToken = ref(null);
const code = ref('');

onMounted(() => {
  // M32: a 2FA user coming back from the Google sign-in enters the code here
  // (#149 CK3: handed over in the auth store's memory)
  const fromGoogle = authStore.takeTwoFactorChallenge();
  if (fromGoogle) {
    challengeToken.value = fromGoogle;
  }
  // #147 FE6: the callback sends a failed Google sign-in back here; the
  // message stays, the address loses it (a reload doesn't show it again)
  // #152 decision C4: an account conflict, where trying again won't help
  const googleError = new Map([
    ['google', 'auth.error.google'],
    ['google-account', 'auth.error.googleAccount'],
  ]).get(route.query.error);
  if (googleError) {
    error.value = { key: googleError };
    router.replace({ query: withoutKeys(route.query, 'error') });
  }
});

function failure(err, { codeStep = false } = {}) {
  const status = err?.response?.status;
  if (status === 401) return { key: codeStep ? 'auth.error.code' : 'auth.error.credentials' };
  // #174 SR10: the password was right, the address isn't confirmed yet
  if (status === 403 && err.response.data?.error === 'EMAIL_NOT_VERIFIED') return { key: 'auth.error.unverified' };
  // #179 (finding 1): five failed sign-ins lock the account for 15 minutes
  if (err?.response?.data?.error === 'ACCOUNT_LOCKED') return { key: 'auth.error.accountLocked' };
  // httpClient turns a 429 into an Error marked rateLimited
  if (status === 429 || err?.rateLimited) return { key: 'auth.error.tooMany' };
  if (status === 400) return codeStep ? { key: 'auth.error.codeFormat' } : (serverMessage(err) ? { text: serverMessage(err) } : { key: 'auth.error.invalid' });
  // no answer at all: the network or the server is down
  if (!err?.response) return { key: 'auth.error.offline' };
  return { key: 'auth.error.generic' };
}

async function handleLogin() {
  isLoading.value = true;
  error.value = null;
  try {
    const result = await authStore.login(credentials);
    if (result?.twoFactorRequired) {
      challengeToken.value = result.challengeToken;
      return;
    }
    router.push({ name: 'Dashboard' });
  } catch (err) {
    error.value = failure(err);
  } finally {
    isLoading.value = false;
  }
}

async function handleTwoFactor() {
  isLoading.value = true;
  error.value = null;
  try {
    await authStore.completeTwoFactorLogin(challengeToken.value, code.value);
    router.push({ name: 'Dashboard' });
  } catch (err) {
    error.value = failure(err, { codeStep: true });
    code.value = '';
  } finally {
    isLoading.value = false;
  }
}

// back to the password, e.g. when the challenge expired (5 minutes)
function backToPassword() {
  challengeToken.value = null;
  code.value = '';
  error.value = null;
}

function handleGoogleLogin() {
  window.location.href = `${API_URL}/auth/google`;
}
</script>

<template>
  <AuthLayout :title="t('auth.login.title')" :lead="challengeToken ? t('auth.code.lead') : t('auth.login.lead')">
    <form v-if="challengeToken" class="auth-form" @submit.prevent="handleTwoFactor">
      <UiField v-slot="field" :label="t('auth.code.label')">
        <UiInput :id="field.id" v-model="code" :described-by="field.describedBy" required inputmode="numeric"
          pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" class="auth-form__code" />
      </UiField>
      <p v-if="error" class="auth-form__error" role="alert">{{ messageText(error, t) }}</p>
      <UiButton type="submit" variant="primary" block :loading="isLoading">{{ t('auth.code.submit') }}</UiButton>
      <button type="button" class="auth-link auth-form__back" @click="backToPassword">{{ t('auth.code.back') }}</button>
    </form>

    <template v-else>
      <form class="auth-form" @submit.prevent="handleLogin">
        <UiField v-slot="field" :label="t('auth.login.identifier')">
          <UiInput :id="field.id" v-model="credentials.identifier" required minlength="3" maxlength="254"
            autocomplete="username" />
        </UiField>
        <UiField v-slot="field" :label="t('auth.login.password')">
          <UiPasswordInput :id="field.id" v-model="credentials.password" required maxlength="128"
            autocomplete="current-password" />
        </UiField>
        <router-link :to="{ name: 'ForgotPassword' }" class="auth-link auth-form__forgot">{{ t('auth.login.forgot') }}</router-link>
        <p v-if="error" class="auth-form__error" role="alert">{{ messageText(error, t) }}</p>
        <UiButton type="submit" variant="primary" block :loading="isLoading">{{ t('auth.login.submit') }}</UiButton>
      </form>
      <div class="auth-or">{{ t('auth.or') }}</div>
      <!-- I3: without the Google logo -->
      <UiButton data-test="google" block @click="handleGoogleLogin"><template #icon><LogIn aria-hidden="true" /></template>{{ t('auth.login.google') }}</UiButton>
    </template>

    <template v-if="!challengeToken" #footer>
      {{ t('auth.login.noAccount') }} <router-link :to="{ name: 'Register' }" class="auth-link">{{ t('auth.login.register') }}</router-link>
    </template>
  </AuthLayout>
</template>

<style scoped src="@/components/auth/auth-form.css"></style>
