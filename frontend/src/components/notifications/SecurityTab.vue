<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ShieldCheck } from '@lucide/vue'
import { useAuthStore } from '@/stores/authStore'
import { serverMessage, messageText } from '@/utils/serverMessage'
import UiPanel from '@/components/ui/UiPanel.vue'
import UiField from '@/components/ui/UiField.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiPasswordInput from '@/components/ui/UiPasswordInput.vue'
import UiButton from '@/components/ui/UiButton.vue'

// T31, FA-06 (M32): 2FA with an authenticator app; T47 (M27): the password
// change; both through the auth store (M25, decision Q19). #147 FE16: the
// new design in both languages; messages are { key } or { text } (messageText)
const { t } = useI18n()
const authStore = useAuthStore()

const twoFactorEnabled = ref(false)
const setup = ref(null) // { secret, qr_code } while the setup waits for its code
const code = ref('')
const message = ref(null)
const busy = ref(false)

const failure = (error, key) => (serverMessage(error) ? { text: serverMessage(error) } : { key })

const run = async (action) => {
  busy.value = true
  message.value = null
  try {
    await action()
  } catch (error) {
    message.value = failure(error, 'security.error')
  } finally {
    busy.value = false
  }
}

onMounted(() =>
  run(async () => {
    twoFactorEnabled.value = (await authStore.getTwoFactorStatus()).enabled
  }),
)

const startSetup = () =>
  run(async () => {
    setup.value = await authStore.setupTwoFactor()
    code.value = ''
  })
const cancelSetup = () => {
  setup.value = null
  code.value = ''
  message.value = null
}
const confirmSetup = () =>
  run(async () => {
    await authStore.enableTwoFactor(code.value)
    twoFactorEnabled.value = true
    setup.value = null
    code.value = ''
  })
const disable = () =>
  run(async () => {
    await authStore.disableTwoFactor(code.value)
    twoFactorEnabled.value = false
    code.value = ''
  })
// six digits only, as the backend takes them
const onCode = (value) => { code.value = String(value).replace(/\D/g, '').slice(0, 6) }

// T47 (M27): the password change with the current password
const passwords = reactive({ current: '', next: '', confirm: '' })
const passwordMessage = ref(null)
const passwordError = ref(null)
const changePassword = async () => {
  passwordMessage.value = null
  passwordError.value = null
  if (passwords.next !== passwords.confirm) {
    passwordError.value = { key: 'security.mismatch' }
    return
  }
  // the backend's rule (registration, NewPasswordDto)
  if (passwords.next.length < 7 || passwords.next.length > 32) {
    passwordError.value = { key: 'security.length' }
    return
  }
  busy.value = true
  try {
    await authStore.changePassword(passwords.current, passwords.next)
    Object.assign(passwords, { current: '', next: '', confirm: '' })
    passwordMessage.value = { key: 'security.changed' }
  } catch (error) {
    passwordError.value = failure(error, 'security.error')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="security">
    <UiPanel :title="t('security.passwordTitle')">
      <form class="security-form" @submit.prevent="changePassword">
        <UiField v-slot="field" id="current-password" :label="t('security.current')">
          <UiPasswordInput :id="field.id" v-model="passwords.current" autocomplete="current-password" required />
        </UiField>
        <UiField v-slot="field" id="new-password" :label="t('security.next')" :help="t('security.lengthHint')">
          <UiPasswordInput :id="field.id" v-model="passwords.next" autocomplete="new-password" required :described-by="field.describedBy" />
        </UiField>
        <UiField v-slot="field" id="confirm-password" :label="t('security.confirm')">
          <UiPasswordInput :id="field.id" v-model="passwords.confirm" autocomplete="new-password" required />
        </UiField>
        <p v-if="passwordError" class="security__error password-error" role="alert">{{ messageText(passwordError, t) }}</p>
        <p v-if="passwordMessage" class="security__ok password-message" role="status">{{ messageText(passwordMessage, t) }}</p>
        <div class="security__actions">
          <UiButton type="submit" variant="primary" :loading="busy">{{ t('security.changePassword') }}</UiButton>
        </div>
        <!-- #174 SR7: an account linked to Google may have no password; the reset sets one -->
        <p class="security__hint" data-test="no-password">
          {{ t('security.noPassword') }}
          <RouterLink :to="{ name: 'ForgotPassword' }">{{ t('security.setPassword') }}</RouterLink>
        </p>
      </form>
    </UiPanel>

    <!-- 2FA (M32) -->
    <UiPanel :title="t('security.twoFactorTitle')">
      <template #actions>
        <span class="security__state" :class="{ 'is-on': twoFactorEnabled }">
          <ShieldCheck v-if="twoFactorEnabled" :size="14" aria-hidden="true" />{{ twoFactorEnabled ? t('security.on') : t('security.off') }}
        </span>
      </template>

      <div v-if="twoFactorEnabled" class="security__block">
        <p class="security__text">{{ t('security.active') }}</p>
        <UiField v-slot="field" id="twofa-off-code" :label="t('security.disableCode')">
          <UiInput :id="field.id" :model-value="code" class="security__code num" inputmode="numeric" maxlength="6"
            autocomplete="one-time-code" @update:model-value="onCode" />
        </UiField>
        <div class="security__actions">
          <UiButton variant="danger" :disabled="busy || code.length !== 6" @click="disable">{{ t('security.disable') }}</UiButton>
        </div>
      </div>

      <div v-else-if="setup" class="security__block">
        <ol class="security__steps">
          <li>{{ t('security.step1') }}</li>
          <li>{{ t('security.step2') }}</li>
        </ol>
        <img class="qr-code" :src="setup.qr_code" :alt="t('security.qrAlt')" width="180" height="180" />
        <p class="security__text">{{ t('security.manual') }} <code class="security__secret">{{ setup.secret }}</code></p>
        <UiField v-slot="field" id="twofa-code" :label="t('security.confirmCode')">
          <UiInput :id="field.id" :model-value="code" class="security__code num" inputmode="numeric" maxlength="6"
            autocomplete="one-time-code" @update:model-value="onCode" />
        </UiField>
        <div class="security__actions">
          <UiButton :disabled="busy" @click="cancelSetup">{{ t('security.cancel') }}</UiButton>
          <UiButton variant="primary" :disabled="busy || code.length !== 6" @click="confirmSetup">{{ t('security.confirmButton') }}</UiButton>
        </div>
      </div>

      <div v-else class="security__block">
        <p class="security__text">{{ t('security.intro') }}</p>
        <div class="security__actions">
          <UiButton variant="primary" :disabled="busy" @click="startSetup">{{ t('security.enable') }}</UiButton>
        </div>
      </div>

      <p v-if="message" class="security__error" role="alert">{{ messageText(message, t) }}</p>
    </UiPanel>
  </div>
</template>

<style scoped>
.security { display: grid; gap: var(--sp-5); }
.security-form, .security__block { display: grid; gap: var(--sp-4); max-width: 420px; }
.security__actions { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.security__text { margin: 0; color: var(--text-2); }
.security__steps { margin: 0; padding-left: var(--sp-5); color: var(--text-2); }
.security__steps li + li { margin-top: var(--sp-1); }
.security__secret { padding: 2px 6px; border-radius: var(--r-chip); background: var(--bg-subtle); color: var(--text); font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
.qr-code { width: 180px; height: 180px; padding: var(--sp-2); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--qr-bg); }
.security__code { max-width: 160px; letter-spacing: 0.2em; }
.security__state { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; padding: 2px var(--sp-2); border-radius: var(--r-full); background: var(--bg-subtle); color: var(--text-2); font-size: var(--fs-xs); font-weight: 600; }
.security__state.is-on { background: var(--st-done-bg); color: var(--st-done); }
.security__error { margin: 0; font-size: var(--fs-sm); color: var(--st-overdue); }
.security__ok { margin: 0; font-size: var(--fs-sm); font-weight: 600; color: var(--st-done); }
</style>
