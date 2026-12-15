---
description: Konto anlegen, E-Mail bestätigen, anmelden, Passwort vergessen und Zwei-Faktor-Code.
appRoutes: [Login, Register, ForgotPassword, VerifyEmail, ResetPassword]
---

# Anmelden und Konto

## Anmelden

Auf der Seite <Ui k="auth.login.title" /> gibst du bei <Ui k="auth.login.identifier" /> deinen Benutzernamen **oder** deine E-Mail-Adresse ein, dazu dein <Ui k="auth.login.password" />. Mit dem Auge im Passwortfeld siehst du, was du getippt hast.

![Die Anmeldeseite](/screenshots/de/login.webp)

Hat deine Schule die Anmeldung mit Google eingerichtet, gibt es zusätzlich <Ui k="auth.login.google" />. Gehört die E-Mail-Adresse deines Google-Kontos schon zu einem EffSync-Konto, wird Google mit diesem Konto verknüpft. Sonst legt EffSync dabei ein neues Schülerkonto an.

Eine Anmeldung gilt **7 Tage** auf diesem Gerät. Danach meldest du dich neu an. Mit <Ui k="account.logout" /> im Kontomenü (oben rechts) meldest du dich sofort ab, zum Beispiel an einem Schulcomputer.

::: warning Zu viele Versuche
Nach **fünf** falschen Passwörtern in 15 Minuten sperrt EffSync dein Konto für 15 Minuten und zeigt <Ui k="auth.error.accountLocked" />. Das schützt dein Konto davor, dass jemand Passwörter durchprobiert. Melden sich sehr viele von einem Anschluss aus an, kann auch <Ui k="auth.error.tooMany" /> kommen; dann reicht eine Minute. Mehr unter [Probleme und Fragen](./troubleshooting#zu-viele-versuche).
:::

## Ein Konto anlegen

1. Klicke auf der Anmeldeseite auf <Ui k="auth.login.register" />.
2. Fülle <Ui k="auth.register.firstname" />, <Ui k="auth.register.lastname" />, <Ui k="auth.register.username" />, <Ui k="auth.register.email" /> und das Passwort zweimal aus. Benutzername und Passwort haben **7 bis 32 Zeichen**.
3. Klicke auf <Ui k="auth.register.submit" />.
4. Du siehst <Ui k="auth.register.sentTitle" />: Öffne die E-Mail von EffSync und klicke auf den Link. Er ist **24 Stunden** gültig.
5. Danach meldest du dich ganz normal an.

![Ein Konto anlegen](/screenshots/de/register.webp)

Ein neues Konto ist ein Schülerkonto. Konten für Lehrkräfte legt die Verwaltung an oder gibt dir die Rolle (siehe [Verwaltung](./admin#konten)).

::: tip Keine E-Mail bekommen?
Schau im Spam-Ordner nach. Meldest du dich mit einem noch nicht bestätigten Konto an, zeigt EffSync <Ui k="auth.error.unverified" /> und schickt den Link noch einmal.
:::

## Passwort vergessen

1. Klicke auf der Anmeldeseite auf <Ui k="auth.login.forgot" />.
2. Gib deine E-Mail-Adresse ein und klicke auf <Ui k="auth.forgot.submit" />.
3. Öffne innerhalb von **30 Minuten** den Link aus der E-Mail und setze bei <Ui k="auth.reset.title" /> ein neues Passwort.

Aus Datenschutzgründen sagt EffSync nicht, ob es zu der Adresse ein Konto gibt: Du siehst immer <Ui k="auth.forgot.sent" />

Mit <Ui k="auth.forgot.google" /> geht es ohne E-Mail: Google bestätigt, dass du es bist, und du setzt gleich ein neues Passwort. So legst du auch ein Passwort fest, wenn du dich bisher nur mit Google angemeldet hast.

Nach dem Zurücksetzen bist du auf allen Geräten abgemeldet.

## Zwei-Faktor-Code

Hast du die [Zwei-Faktor-Authentifizierung](./profile#zwei-faktor-authentifizierung) eingeschaltet, fragt EffSync nach dem Passwort einen <Ui k="auth.code.label" />: die sechs Ziffern, die deine Authenticator-App gerade anzeigt. Der Code wechselt alle 30 Sekunden; nimm immer den aktuellen.

Hast du dein Handy verloren, kann dir die Verwaltung die Zwei-Faktor-Authentifizierung zurücksetzen.

## E-Mail bestätigen

Der Link aus der Registrierungs-E-Mail öffnet die Seite <Ui k="auth.verify.title" />. Steht dort <Ui k="auth.verify.badLink" />, ist der Link älter als 24 Stunden oder wurde schon benutzt. Melde dich dann mit deinem Passwort an; EffSync schickt dir einen neuen Link.
