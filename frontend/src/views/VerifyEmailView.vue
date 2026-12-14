<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { takeTokenFromHash } from '@/utils/tokenFromHash'

// #174 SR10: the confirmation mail links here with the token in the URL
// fragment (decision Q9), which no server log sees
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()

// checking | done | badLink | failed
const state = ref('checking')

onMounted(async () => {
  const token = await takeTokenFromHash(route, router)
  if (!token) {
    state.value = 'badLink'
    return
  }
  try {
    await authStore.verifyEmail(token)
    state.value = 'done'
  } catch (err) {
    const status = err?.response?.status
    state.value = status === 401 || status === 400 ? 'badLink' : 'failed'
  }
})
</script>

<template>
  <AuthLayout :title="t('auth.verify.title')">
    <p v-if="state === 'checking'" role="status">{{ t('auth.verify.checking') }}</p>
    <p v-else-if="state === 'done'" class="auth-form__ok" role="status" data-test="verify-done">{{ t('auth.verify.done') }}</p>
    <p v-else-if="state === 'badLink'" class="auth-form__error" role="alert" data-test="verify-bad">{{ t('auth.verify.badLink') }}</p>
    <p v-else class="auth-form__error" role="alert" data-test="verify-failed">{{ t('auth.error.later') }}</p>
    <template #footer>
      <router-link :to="{ name: 'Login' }" class="auth-link">{{ t('auth.verify.toLogin') }}</router-link>
    </template>
  </AuthLayout>
</template>

<style scoped src="@/components/auth/auth-form.css"></style>
