<script setup>
import { ref, reactive, watch, nextTick } from 'vue';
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

// the form checks the server's rules (CreateUserDto) itself and says at the
// field what is wrong: the browser's own bubble can hide behind the password
// manager's pop-up, and maxlength cut long input off without a word
// the message keys are written out, so check:i18n finds each one
const LIMITS = {
  firstname: { min: 3, short: 'auth.register.invalid.firstnameShort' },
  lastname: { min: 3, short: 'auth.register.invalid.lastnameShort' },
  username: { min: 7, max: 32, short: 'auth.register.invalid.usernameShort', long: 'auth.register.invalid.usernameLong' },
  password: { min: 7, max: 32, short: 'auth.register.invalid.passwordShort', long: 'auth.register.invalid.passwordLong' },
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldErrors = reactive({});

function problemOf(name) {
  // lengths as the server counts them, without trimming
  const value = form[name];
  if (name === 'email') return EMAIL.test(value.trim()) ? null : { key: 'auth.register.invalid.email' };
  if (name === 'confirm') return form.confirm === form.password ? null : { key: 'auth.error.mismatch' };
  const { min, max, short, long } = LIMITS[name];
  if (value.length < min) return { key: short, min };
  if (max && value.length > max) return { key: long, max };
  return null;
}

// a message goes away as soon as its field is fixed
watch(form, () => {
  for (const name of Object.keys(fieldErrors)) {
    if (!problemOf(name)) delete fieldErrors[name];
  }
});

const errorText = (name) => {
  const problem = fieldErrors[name];
  return problem ? t(problem.key, problem) : '';
};

async function focusFirstProblem() {
  await nextTick();
  const first = Object.keys(form).find((name) => fieldErrors[name]);
  document.querySelector(`[name="${first}"]`)?.focus();
}

async function handleRegister() {
  for (const name of Object.keys(form)) {
    const problem = problemOf(name);
    if (problem) fieldErrors[name] = problem;
    else delete fieldErrors[name];
  }
  if (Object.keys(fieldErrors).length) {
    await focusFirstProblem();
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
    <form class="auth-form" novalidate @submit.prevent="handleRegister">
      <div class="auth-form__pair">
        <UiField v-slot="field" :label="t('auth.register.firstname')" :error="errorText('firstname')">
          <UiInput :id="field.id" v-model="form.firstname" :described-by="field.describedBy" :invalid="field.invalid"
            name="firstname" required minlength="3" autocomplete="given-name" />
        </UiField>
        <UiField v-slot="field" :label="t('auth.register.lastname')" :error="errorText('lastname')">
          <UiInput :id="field.id" v-model="form.lastname" :described-by="field.describedBy" :invalid="field.invalid"
            name="lastname" required minlength="3" autocomplete="family-name" />
        </UiField>
      </div>
      <UiField v-slot="field" :label="t('auth.register.username')" :help="t('auth.register.rule')" :error="errorText('username')">
        <UiInput :id="field.id" v-model="form.username" :described-by="field.describedBy" :invalid="field.invalid"
          name="username" required minlength="7" autocomplete="username" />
      </UiField>
      <UiField v-slot="field" :label="t('auth.register.email')" :error="errorText('email')">
        <UiInput :id="field.id" v-model="form.email" :described-by="field.describedBy" :invalid="field.invalid"
          type="email" name="email" required autocomplete="email" />
      </UiField>
      <UiField v-slot="field" :label="t('auth.login.password')" :help="t('auth.register.rule')" :error="errorText('password')">
        <UiPasswordInput :id="field.id" v-model="form.password" :described-by="field.describedBy" :invalid="field.invalid"
          name="password" required minlength="7" autocomplete="new-password" />
      </UiField>
      <UiField v-slot="field" :label="t('auth.register.confirm')" :error="errorText('confirm')">
        <UiPasswordInput :id="field.id" v-model="form.confirm" :described-by="field.describedBy" :invalid="field.invalid"
          name="confirm" required autocomplete="new-password" />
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
