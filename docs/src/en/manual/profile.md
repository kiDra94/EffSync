---
description: Profile and picture, password, two-factor authentication, signed-in devices, e-mails, settings and your own permissions.
appRoutes: [UserProfile, Settings, PermissionsDetail]
---

# Profile and settings

You open your profile with your initials at the top right → <Ui k="account.profile" />. It has five tabs: <Ui k="profile.tab.profile" />, <Ui k="profile.tab.security" />, <Ui k="profile.tab.sessions" />, <Ui k="profile.tab.notifications" /> and <Ui k="profile.tab.email" />.

## Profile and picture

Under <Ui k="profile.tab.profile" /> are your <Ui k="profile.details" />. <Ui k="profile.edit" /> changes your first and last name. <Ui k="profile.adminHint" />

<Ui k="avatar.change" /> uploads a profile picture: <Ui k="avatar.hint" /> <Ui k="avatar.remove" /> takes it away again; then EffSync shows your initials.

A click on a name, for example among a task's members, opens that person's profile. There you only see their data.

## Changing your password

Under <Ui k="profile.tab.security" />: <Ui k="security.current" />, the new password twice, then <Ui k="security.changePassword" />. <Ui k="security.lengthHint" />

![The Security tab](/screenshots/en/profile-security.webp)

Have you only signed in with Google so far and have no password? Then set one with [Forgotten password](./sign-in#forgotten-password).

## Two-factor authentication

With two-factor authentication (2FA) a stolen password is no longer enough: when you sign in, EffSync also asks for a code from an authenticator app, for example Google Authenticator, Microsoft Authenticator or Aegis.

**Turning it on:**

1. Under <Ui k="profile.tab.security" /> click <Ui k="security.enable" />.
2. <Ui k="security.step1" /> <Ui k="security.manual" /> The key is below it.
3. <Ui k="security.step2" />
4. <Ui k="security.confirmButton" />.

Afterwards every sign-in ends, including the one on this device. Within 15 minutes at the latest you sign in again, this time with a code.

**Turning it off:** enter the current code at <Ui k="security.disableCode" /> and click <Ui k="security.disable" />.

::: warning Lost your phone?
Without the app you can't get into your account. Ask your school's administration; they reset the 2FA. Then you sign in with your password only and can set up 2FA again.
:::

## Signed-in devices

<Ui k="profile.tab.sessions" /> shows every device you are signed in on, with browser, system and when it was last active. <Ui k="sessions.current" /> is the one in front of you.

![Signed-in devices](/screenshots/en/profile-sessions.webp)

<Ui k="sessions.revoke" /> signs a device out, for example a school computer where you forgot to sign out. A page still open there can keep working for up to 15 minutes.

## Notifications

The tab <Ui k="profile.tab.notifications" /> is the whole list of your notifications, see [Overview and navigation](./overview#notifications).

## E-mail notifications

Under <Ui k="profile.tab.email" /> you choose what EffSync also e-mails you about:

- <Ui k="email.deadline" />: <Ui k="email.deadlineHint" />
- <Ui k="email.mention" />: <Ui k="email.mentionHint" />
- <Ui k="email.comment" />: <Ui k="email.commentHint" />
- <Ui k="email.digest" />: <Ui k="email.digestHint" /> At <Ui k="email.frequency" /> you pick <Ui k="email.daily" /> or <Ui k="email.weekly" />.

![E-mail notifications](/screenshots/en/profile-email.webp)

Every change is saved at once.

## Settings

Under <Ui k="account.settings" />: <Ui k="settings.sub" />

- <Ui k="settings.theme.label" />: <Ui k="settings.theme.light" />, <Ui k="settings.theme.dark" /> or <Ui k="settings.theme.system" />. <Ui k="settings.theme.hint" /> The moon or sun at the top switches quickly.
- <Ui k="settings.calendar.title" />: see [Calendar settings](./calendar#calendar-settings).
- <Ui k="language.label" />: <Ui k="language.de" /> or <Ui k="language.en" />. This also works in the account menu and on the sign-in page; EffSync remembers the language for your account.

![The settings](/screenshots/en/settings.webp)

## My permissions

<Ui k="account.permissions" /> in the account menu shows <Ui k="permissions.sub" />

![My permissions](/screenshots/en/permissions.webp)

A permission can be <Ui k="permissions.state.valid" />, <Ui k="permissions.state.expired" /> or <Ui k="permissions.state.future" />. If you are missing one, ask the administration.
