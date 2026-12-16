---
description: Profil und Bild, Passwort, Zwei-Faktor-Authentifizierung, angemeldete Geräte, E-Mails, Einstellungen und eigene Rechte.
appRoutes: [UserProfile, Settings, PermissionsDetail]
---

# Profil und Einstellungen

Dein Profil öffnest du über dein Kürzel oben rechts → <Ui k="account.profile" />. Es hat fünf Reiter: <Ui k="profile.tab.profile" />, <Ui k="profile.tab.security" />, <Ui k="profile.tab.sessions" />, <Ui k="profile.tab.notifications" /> und <Ui k="profile.tab.email" />.

## Profil und Bild

Unter <Ui k="profile.tab.profile" /> stehen deine <Ui k="profile.details" />. Mit <Ui k="profile.edit" /> änderst du Vor- und Nachnamen. <Ui k="profile.adminHint" />

<Ui k="avatar.change" /> lädt ein Profilbild hoch: <Ui k="avatar.hint" /> <Ui k="avatar.remove" /> nimmt es wieder weg; dann zeigt EffSync deine Initialen.

Ein Klick auf einen Namen, etwa in den Mitgliedern einer Aufgabe, öffnet das Profil dieser Person. Dort siehst du nur ihre Daten.

## Passwort ändern

Unter <Ui k="profile.tab.security" />: <Ui k="security.current" />, zweimal das neue Passwort, dann <Ui k="security.changePassword" />. <Ui k="security.lengthHint" />

![Der Reiter Sicherheit](/screenshots/de/profile-security.webp)

Du hast dich bisher nur mit Google angemeldet und hast kein Passwort? Dann setzt du eines über [Passwort vergessen](./sign-in#passwort-vergessen).

## Zwei-Faktor-Authentifizierung

Mit der Zwei-Faktor-Authentifizierung (2FA) reicht ein gestohlenes Passwort nicht mehr: Bei der Anmeldung fragt EffSync zusätzlich einen Code aus einer Authenticator-App ab, zum Beispiel Google Authenticator, Microsoft Authenticator oder Aegis.

**Einschalten:**

1. Unter <Ui k="profile.tab.security" /> auf <Ui k="security.enable" /> klicken.
2. <Ui k="security.step1" /> <Ui k="security.manual" /> Der Schlüssel steht darunter.
3. <Ui k="security.step2" />
4. <Ui k="security.confirmButton" />.

Danach endet jede Anmeldung, auch die auf diesem Gerät. Spätestens nach 15 Minuten meldest du dich neu an, diesmal mit Code.

**Ausschalten:** Den aktuellen Code bei <Ui k="security.disableCode" /> eingeben und <Ui k="security.disable" />.

::: warning Handy verloren?
Ohne die App kommst du nicht mehr in dein Konto. Wende dich an die Verwaltung deiner Schule; sie setzt die 2FA zurück. Danach meldest du dich nur mit dem Passwort an und kannst die 2FA neu einrichten.
:::

## Angemeldete Geräte

<Ui k="profile.tab.sessions" /> zeigt jedes Gerät, auf dem du angemeldet bist, mit Browser, System und wann es zuletzt aktiv war. <Ui k="sessions.current" /> ist das, vor dem du gerade sitzt.

![Angemeldete Geräte](/screenshots/de/profile-sessions.webp)

<Ui k="sessions.revoke" /> meldet ein Gerät ab, zum Beispiel einen Schulcomputer, an dem du dich nicht abgemeldet hast. Eine dort offene Seite kann noch bis zu 15 Minuten weiterarbeiten.

## Benachrichtigungen

Der Reiter <Ui k="profile.tab.notifications" /> ist die ganze Liste deiner Hinweise, siehe [Übersicht und Navigation](./overview#benachrichtigungen).

## E-Mail-Benachrichtigungen

Unter <Ui k="profile.tab.email" /> wählst du, worüber EffSync dir zusätzlich eine E-Mail schreibt:

- <Ui k="email.deadline" />: <Ui k="email.deadlineHint" />
- <Ui k="email.mention" />: <Ui k="email.mentionHint" />
- <Ui k="email.comment" />: <Ui k="email.commentHint" />
- <Ui k="email.digest" />: <Ui k="email.digestHint" /> Bei <Ui k="email.frequency" /> wählst du <Ui k="email.daily" /> oder <Ui k="email.weekly" />.

![E-Mail-Benachrichtigungen](/screenshots/de/profile-email.webp)

Jede Änderung ist sofort gespeichert.

## Einstellungen

Unter <Ui k="account.settings" />: <Ui k="settings.sub" />

- <Ui k="settings.theme.label" />: <Ui k="settings.theme.light" />, <Ui k="settings.theme.dark" /> oder <Ui k="settings.theme.system" />. <Ui k="settings.theme.hint" /> Der Mond oder die Sonne oben schaltet schnell um.
- <Ui k="settings.calendar.title" />: siehe [Einstellungen für den Kalender](./calendar#einstellungen-fur-den-kalender).
- <Ui k="language.label" />: <Ui k="language.de" /> oder <Ui k="language.en" />. Das geht auch im Kontomenü und auf der Anmeldeseite; EffSync merkt sich die Sprache für dein Konto.

![Die Einstellungen](/screenshots/de/settings.webp)

## Meine Rechte

<Ui k="account.permissions" /> im Kontomenü zeigt <Ui k="permissions.sub" />

![Meine Rechte](/screenshots/de/permissions.webp)

Ein Recht kann <Ui k="permissions.state.valid" />, <Ui k="permissions.state.expired" /> oder <Ui k="permissions.state.future" /> sein. Fehlt dir ein Recht, wende dich an die Verwaltung.
