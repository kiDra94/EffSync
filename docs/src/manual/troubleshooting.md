---
description: Was hilft bei Fehlermeldungen beim Anmelden, Hochladen und Arbeiten, und häufige Fragen.
appRoutes: []
---

# Probleme und Fragen

## Anmelden

### Zu viele Versuche

> <Ui k="auth.error.accountLocked" />

Nach **fünf** falschen Passwörtern in 15 Minuten ist dein Konto für 15 Minuten gesperrt, auch für das richtige Passwort. Das bremst jeden, der Passwörter durchprobiert. Warte die 15 Minuten ab; weißt du dein Passwort nicht mehr, setze es danach über <Ui k="auth.login.forgot" /> neu.

> <Ui k="auth.error.tooMany" />

Diese Grenze zählt Anfragen pro Internetanschluss. In der Schule teilen sich oft viele Geräte einen Anschluss; melden sich dort sehr viele gleichzeitig an, kann sie auch dich treffen, obwohl du dich nicht vertippt hast. Warte eine Minute. Passiert das oft, sag dem technischen Betrieb Bescheid.

Dieselbe Grenze gilt beim Registrieren, bei <Ui k="auth.login.forgot" />, beim Ändern des Passworts und bei der Zwei-Faktor-Authentifizierung.

### Benutzername oder Passwort falsch

> <Ui k="auth.error.credentials" />

- Prüfe die Feststelltaste und die Tastatursprache.
- Statt des Benutzernamens geht auch die E-Mail-Adresse.
- Hast du dich bisher nur mit Google angemeldet, hast du kein Passwort: nimm <Ui k="auth.login.google" />.
- Sonst: [Passwort vergessen](./sign-in#passwort-vergessen).

### E-Mail noch nicht bestätigt

> <Ui k="auth.error.unverified" />

Öffne die neue E-Mail und klicke auf den Link. Keine E-Mail da? Schau im Spam-Ordner nach und prüfe, ob die Adresse stimmt; sonst hilft die Verwaltung.

### Der Link ist ungültig oder abgelaufen

Links zum Bestätigen gelten 24 Stunden, Links zum Zurücksetzen des Passworts 30 Minuten und nur einmal. Fordere einen neuen an: zum Bestätigen einfach anmelden, zum Zurücksetzen noch einmal <Ui k="auth.login.forgot" />.

### Der Zwei-Faktor-Code wird nicht angenommen

> <Ui k="auth.error.code" />

- Nimm den Code, der **gerade** angezeigt wird, nicht einen, der gleich abläuft.
- Stell die Uhr deines Handys auf automatisch (Netzwerkzeit). Geht sie falsch, sind die Codes falsch.
- Hast du EffSync mehrfach in der App, nimm den neuesten Eintrag.
- Handy verloren: Die Verwaltung setzt die Zwei-Faktor-Authentifizierung zurück.

### Anmeldung mit Google klappt nicht

> <Ui k="auth.error.googleAccount" />

Die E-Mail-Adresse deines Google-Kontos gehört schon zu einem EffSync-Konto, das mit einem **anderen** Google-Konto verknüpft ist. Melde dich mit Benutzername und Passwort an, oder wähle bei Google das richtige Konto.

### Ich wurde plötzlich abgemeldet

Das ist kein Fehler, wenn

- deine Anmeldung älter als 7 Tage ist,
- du dein Passwort geändert oder zurückgesetzt hast (dann endet die Anmeldung auf allen anderen Geräten),
- du die Zwei-Faktor-Authentifizierung eingeschaltet hast (dann endet jede Anmeldung),
- du dieses Gerät unter [Angemeldete Geräte](./profile#angemeldete-gerate) abgemeldet hast.

Melde dich einfach neu an.

### Der Server ist nicht erreichbar

> <Ui k="auth.error.offline" />

Prüfe deine Internetverbindung. Geht das Internet und EffSync trotzdem nicht, ist der Server gerade nicht erreichbar; versuch es später noch einmal oder sag dem technischen Betrieb Bescheid.

## Arbeiten

### Die Datei lässt sich nicht hochladen

- <Ui k="upload.tooLarge" /> Verkleinere die Datei, zum Beispiel ein PDF statt Fotos, oder teile sie auf.
- Falsches Format: <Ui k="upload.badType" /> Speichere die Datei in einem dieser Formate.
- Mehr als fünf Uploads in einer Minute bremst EffSync ebenfalls; warte kurz.
- Ist die Aufgabe gesperrt, geht keine Abgabe mehr (siehe unten).

### Beim Öffnen steht „blob:“ in der Adresse

Das ist richtig so. Der Browser zeigt eine Kopie des Dokuments, die nur in diesem Tab existiert. Den Link kannst du nicht weitergeben; teile stattdessen die Aufgabe oder schick die Datei im Chat.

### Ich kann eine Aufgabe nicht bearbeiten oder verschieben

- Steht <Ui k="board.locked" /> darauf, ist sie gesperrt: überfällig, bewertet oder von Hand. Siehe [Gesperrte Aufgaben](./tasks#gesperrte-aufgaben).
- Du bist nicht Mitglied, oder dein Recht reicht nicht. Siehe [Mitglieder und Rechte](./tasks#mitglieder-und-rechte).

### Ich kann eine Aufgabe nicht auf Erledigt setzen

<Ui k="board.needs100" />. Setze den Fortschritt auf 100 %, oder hake alle Teilaufgaben ab.

### Mir fehlt ein Bereich in der Navigation

Welche Bereiche du siehst, hängt von deiner Rolle ab ([Übersicht](./overview#welche-bereiche-du-siehst)). Unter <Ui k="account.permissions" /> siehst du deine Rollen. Fehlt dir etwas, wende dich an die Verwaltung.

### Ich bekomme keine E-Mails

- Ist unter [E-Mail-Benachrichtigungen](./profile#e-mail-benachrichtigungen) etwas eingeschaltet?
- Schau im Spam-Ordner nach.
- Mit <Ui k="email.digest" /> kommen Kommentare gesammelt um 7 Uhr, nicht einzeln.

### Die App zeigt „Keine Verbindung“

Das Gerät ist offline. Sobald das Internet wieder da ist, lade die Seite neu. Siehe [Als App installieren](./app#ohne-internet).

## Hilfe in der App

Das Fragezeichen oben rechts zwischen der Glocke und deinem Kürzel (<Ui k="help.link" />) öffnet dieses Handbuch auf der Seite zum Bildschirm, auf dem du gerade bist. Auf der Anmeldeseite steht <Ui k="help.link" /> oben links.
