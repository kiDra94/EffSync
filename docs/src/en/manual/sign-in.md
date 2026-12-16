---
description: Creating an account, confirming the e-mail, signing in, a forgotten password and the two-factor code.
appRoutes: [Login, Register, ForgotPassword, VerifyEmail, ResetPassword]
---

# Signing in and your account

## Signing in

On the page <Ui k="auth.login.title" />, enter your username **or** your e-mail address at <Ui k="auth.login.identifier" />, and your <Ui k="auth.login.password" />. The eye in the password field shows what you typed.

![The sign-in page](/screenshots/en/login.webp)

If your school has set up signing in with Google, there is also <Ui k="auth.login.google" />. If the e-mail address of your Google account already belongs to an EffSync account, Google gets linked to that account. Otherwise EffSync creates a new student account.

A sign-in lasts **7 days** on this device; then you sign in again. <Ui k="account.logout" /> in the account menu (top right) signs you out at once, for example on a school computer.

::: warning Too many attempts
After **five** wrong passwords within 15 minutes EffSync locks your account for 15 minutes and shows <Ui k="auth.error.accountLocked" />. This keeps others from trying out passwords on your account. If very many people sign in from one connection, <Ui k="auth.error.tooMany" /> can show too; then a minute is enough. More in [Problems and questions](./troubleshooting#too-many-attempts).
:::

## Creating an account

1. On the sign-in page click <Ui k="auth.login.register" />.
2. Fill in <Ui k="auth.register.firstname" />, <Ui k="auth.register.lastname" />, <Ui k="auth.register.username" />, <Ui k="auth.register.email" /> and the password twice. Username and password have **7 to 32 characters**.
3. Click <Ui k="auth.register.submit" />.
4. You see <Ui k="auth.register.sentTitle" />: open the e-mail from EffSync and click the link. It is valid for **24 hours**.
5. Then you sign in as usual.

![Creating an account](/screenshots/en/register.webp)

A new account is a student account. Teachers get their accounts or their role from the administration (see [Administration](./admin#accounts)).

::: tip No e-mail?
Look in your spam folder. If you sign in with an account that isn't confirmed yet, EffSync shows <Ui k="auth.error.unverified" /> and sends the link again.
:::

## Forgotten password

1. On the sign-in page click <Ui k="auth.login.forgot" />.
2. Enter your e-mail address and click <Ui k="auth.forgot.submit" />.
3. Within **30 minutes**, open the link in the e-mail and set a new password at <Ui k="auth.reset.title" />.

For privacy, EffSync doesn't say whether the address has an account: you always see <Ui k="auth.forgot.sent" />

<Ui k="auth.forgot.google" /> works without e-mail: Google confirms it is you, and you set a new password right away. This is also how you set a password if you have only signed in with Google so far.

After a reset you are signed out on all devices.

## Two-factor code

If you have turned on [two-factor authentication](./profile#two-factor-authentication), EffSync asks for a <Ui k="auth.code.label" /> after the password: the six digits your authenticator app shows right now. The code changes every 30 seconds; always take the current one.

If you have lost your phone, the administration can reset your two-factor authentication.

## Confirming your e-mail

The link in the sign-up e-mail opens the page <Ui k="auth.verify.title" />. If it says <Ui k="auth.verify.badLink" />, the link is older than 24 hours or was used already. Sign in with your password then; EffSync sends you a new link.
