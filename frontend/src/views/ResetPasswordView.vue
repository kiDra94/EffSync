<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import UiField from '@/components/ui/UiField.vue'
import UiPasswordInput from '@/components/ui/UiPasswordInput.vue'
import UiButton from '@/components/ui/UiButton.vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { takeTokenFromHash } from '@/utils/tokenFromHash'
import { serverMessage, messageText } from '@/utils/serverMessage'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()

const password = ref('')
const passwordConfirm = ref('')
const isLoading = ref(false)
// { key } or { text } (decision L3): keys follow a language switch
const message = ref(null)
const errorMessage = ref(null)
const token = ref(null)
let leaving = null
onBeforeUnmount(() => clearTimeout(leaving))

onMounted(async () => {
  // the Google reset callback sends the token in the URL fragment (decision Q9)
  token.value = await takeTokenFromHash(route, router)
  if (!token.value) {
    errorMessage.value = { key: 'auth.reset.badLink' }
  } else {
    // Put the token into the store and localStorage so authApi calls work
    authStore.token = token.value
    localStorage.setItem('authToken', token.value)
    // the reset token starts no session (M12): drop a previous session's refresh token
    localStorage.removeItem('refreshToken')
  }
})

const handleSubmit = async () => {
  errorMessage.value = null
  message.value = null

  // the same rules as the backend (NewPasswordDto) and the registration
  if (password.value.length < 7 || password.value.length > 32) {
    errorMessage.value = { key: 'auth.error.length' }
    return
  }
  if (password.value !== passwordConfirm.value) {
    errorMessage.value = { key: 'auth.error.mismatch' }
    return
  }

  isLoading.value = true
  try {
    await authStore.setNewPassword(password.value)
    message.value = { key: 'auth.reset.done' }
    // the message first; logout ends the reset token's session and opens the login
    leaving = setTimeout(() => authStore.logout(), 2500)
  } catch (err) {
    const text = serverMessage(err)
    errorMessage.value = text ? { text } : { key: 'auth.reset.failed' }
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <!-- FA-07: the new password after the Google check (decision Q9); #147 FE6 -->
  <AuthLayout :title="t('auth.reset.title')" :lead="token ? t('auth.reset.lead') : ''">
    <form class="auth-form" @submit.prevent="handleSubmit">
      <UiField v-slot="field" :label="t('auth.reset.password')" :help="t('auth.register.rule')">
        <UiPasswordInput :id="field.id" v-model="password" :described-by="field.describedBy" required maxlength="32"
          autocomplete="new-password" :disabled="!token" />
      </UiField>
      <UiField v-slot="field" :label="t('auth.register.confirm')">
        <UiPasswordInput :id="field.id" v-model="passwordConfirm" required maxlength="32" autocomplete="new-password"
          :disabled="!token" />
      </UiField>
      <p v-if="errorMessage" class="auth-form__error" role="alert">{{ messageText(errorMessage, t) }}</p>
      <p v-if="message" class="auth-form__ok" role="status">{{ messageText(message, t) }}</p>
      <UiButton type="submit" variant="primary" block :loading="isLoading" :disabled="!token">{{ t('auth.reset.submit') }}</UiButton>
    </form>
    <template #footer>
      <router-link :to="{ name: 'Login' }" class="auth-link">{{ t('auth.backToLogin') }}</router-link>
    </template>
  </AuthLayout>
</template>

<style scoped src="@/components/auth/auth-form.css"></style>
