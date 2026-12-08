<script setup>
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { takeTokensFromHash } from '@/utils/tokenFromHash'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { t } = useI18n()

// decision Q9: the Google callback sends the tokens in the URL fragment
// (/auth-callback#token=…&refreshToken=…, M12); the store loads the user
// (M25: views reach the API only through stores, decision Q19)
onMounted(async () => {
  // the tokens must not stay in the address bar or the browser history
  const { token, refreshToken, challenge } = await takeTokensFromHash(route, router)

  // M32: with 2FA on, the login page asks for the code first
  if (challenge) {
    sessionStorage.setItem('twoFactorChallenge', challenge)
    router.push({ name: 'Login' })
    return
  }

  if (!token) {
    console.error('Kein Token im Auth-Callback erhalten')
    router.push({ name: 'Login', query: { error: 'google' } })
    return
  }

  try {
    await authStore.completeGoogleSignIn({ token, refreshToken })
    router.push({ name: 'Dashboard' })
  } catch (error) {
    console.error('Fehler beim Verarbeiten des Auth-Callbacks:', error)
    // #147 FE6: the login page says that the Google sign-in failed
    router.push({ name: 'Login', query: { error: 'google' } })
  }
})
</script>

<template>
  <!-- #147 FE6: the loading state; a failure goes back to the login with its message -->
  <AuthLayout :title="t('auth.callback.title')">
    <div class="callback" role="status">
      <span class="callback__spinner" aria-hidden="true"></span>{{ t('auth.callback.busy') }}
    </div>
  </AuthLayout>
</template>

<style scoped>
.callback { display: grid; justify-items: center; gap: var(--sp-4); margin-top: var(--sp-6); color: var(--text-muted); }
.callback__spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  border-radius: var(--r-full);
  animation: callback-spin 0.8s linear infinite;
}
@keyframes callback-spin { to { transform: rotate(360deg); } }
</style>
