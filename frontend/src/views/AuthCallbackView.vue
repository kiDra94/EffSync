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

// decision Q9, #149: the Google callback sets the httpOnly refresh cookie and
// redirects here; the session comes from that cookie, and the router guard
// loads the user on the way to the dashboard (M25: through the store, Q19)
onMounted(async () => {
  // no token may stay in the address bar or the browser history
  const { challenge } = await takeTokensFromHash(route, router)

  // M32: with 2FA on, the login page asks for the code first; the challenge
  // goes there in the store's memory (#149 CK3)
  if (challenge) {
    authStore.keepTwoFactorChallenge(challenge)
    // another user's session still in this browser ends first, or the
    // login page would send this one to that user's dashboard (CK2 review)
    if (authStore.isAuthenticated) {
      await authStore.logout()
    } else {
      router.push({ name: 'Login' })
    }
    return
  }

  await authStore.restoreSession()
  if (!authStore.isAuthenticated) {
    console.error('Keine Sitzung nach der Google-Anmeldung')
    // #147 FE6: the login page says that the Google sign-in failed
    router.push({ name: 'Login', query: { error: 'google' } })
    return
  }
  router.push({ name: 'Dashboard' })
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
