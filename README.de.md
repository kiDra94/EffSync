# EffSync: webbasiertes Taskmanagementsystem zur effizienten Organisation und Zusammenarbeit in Teams
![CI Status](https://github.com/kiDra94/EffSync/actions/workflows/ci.yml/badge.svg?branch=development)

🇬🇧 [English](README.md) · 🇩🇪 **Deutsch**

Software, die Einzelpersonen und Teams hilft, Aufgaben zu planen, zu organisieren, zu delegieren, zu verfolgen und abzuschließen, um Projekte und Arbeitsabläufe effizienter zu gestalten.

EffSync ist im Rahmen einer Diplomarbeit an der HTL BULME Graz entstanden. Die schriftliche Arbeit liegt im Ordner [`thesis/`](thesis/).

> [!NOTE]
> EffSync befindet sich noch in Entwicklung. Die Kernfunktionen laufen, weitere Features sind geplant – siehe die Status-Spalte in der [Feature-Liste](#features).

![Dashboard](documents/redesign/after/dashboard-light-1440.png)

## Screenshots

Das Redesign aus Issue #147 (deutsche Oberfläche, hell und dunkel; mehr in [`documents/redesign/after/`](documents/redesign/after/), der Stand davor in [`documents/redesign/before/`](documents/redesign/before/)).

| Aufgaben-Board | Aufgabendetail |
|---|---|
| ![Aufgaben-Board](documents/redesign/after/tasks-light-1440.png) | ![Aufgabendetail](documents/redesign/after/taskdetail-light-1440.png) |
| **Kalender** | **Chat (dunkel)** |
| ![Kalender](documents/redesign/after/calendar-light-1440.png) | ![Chat](documents/redesign/after/chat-dark-1440.png) |
| **Dokumente** | **Login** |
| ![Dokumente](documents/redesign/after/documents-light-1440.png) | ![Login](documents/redesign/after/login-light-1440.png) |
| **Telefon: Übersicht** | **Telefon: Board (dunkel)** |
| ![Übersicht am Telefon](documents/redesign/after/dashboard-light-375.png) | ![Board am Telefon](documents/redesign/after/tasks-dark-375.png) |

## Zielgruppe

- **Schule:** Schüler:innen und Lehrkräfte. Lehrkräfte erstellen Tasks für Klassen, Schüler:innen reichen Abgaben ein und werden bewertet.
- **Ausblick:** eine firmenorientierte Variante, in der Vorgesetzte Tasks bzw. Tickets für Mitarbeitende erzeugen. Der Hauptunterschied liegt darin, dass die Datenbank die Firmenstruktur abbilden muss.

## Features

Legende: ✅ umgesetzt · 🟡 teilweise umgesetzt · ❌ nicht umgesetzt

### Tasks

| Feature | Verantwortlich | Status |
|---|---|---|
| Tasks erstellen, bearbeiten, löschen | Drazen | ✅ |
| Subtasks in beliebiger Tiefe (mit Schutz vor Zirkelbezügen) | Drazen | ✅ |
| Sortieren nach Fälligkeit und Priorität, Filtern nach Status | Drazen | ✅ |
| Löschen nur nach Eingabe des Task-Titels (wie bei GitHub) | Drazen | ✅ |
| Task-Templates | Drazen | ✅ |
| Mitglieder zu Tasks hinzufügen, mit Rechten `READ`/`WRITE`/`EXECUTE` pro Task, die auch für seine Subtasks gelten | Ereny / Drazen | ✅ |
| Private Tasks: Lehrkräfte und Schüler:innen sehen nur die Tasks, an denen sie beteiligt sind, Admins sehen alle | Drazen | ✅ |
| Logische Verknüpfung von Subtasks (AND, OR, XOR, NOT) für automatisches Abschließen des Parent-Tasks | Drazen | ✅ |
| Abgaben nach Ablauf der Deadline sperren bzw. Deadline verlängern (nur durch den Ersteller) | Ereny | ✅ |
| Bewertung von Abgaben durch Lehrkräfte | Ereny | ✅ |
| Notenansicht für Schüler:innen, Bewertungsbemerkungen in der Task-Detailansicht | Ereny / Drazen | ✅ |
| Kommentare zu Tasks mit @Erwähnungen | Drazen | ✅ |
| Aktivitätsprotokoll für jede Task-Änderung, mit Audit-Log-Ansicht für Admins | Drazen | ✅ |
| Tasks in verpflichtende und optionale Teile einteilen | – | ❌ |
| Task schließt automatisch nach _n_ erfolgreichen Abgaben (z. B. Code-Challenge) | Ereny | ❌ |
| Unit-Testergebnisse automatisch als Fortschritt übernehmen | Drazen | ❌ |

### Dashboard & Kalender

| Feature | Verantwortlich | Status |
|---|---|---|
| Dashboard mit Projektmetriken (Statusverteilung, Fortschritt, überfällige Tasks) | Ereny | ✅ |
| Kalender mit Jahres-, Monats-, Wochen- und Tagesansicht inkl. Stundenplan | Ereny / Drazen | ✅ |
| Personalisierung der Oberfläche (aktuell: Dark Mode, pro User gespeichert, und Kalendereinstellungen; keine frei wählbaren Elemente) | Drazen | 🟡 |
| Globale Suche über Projekte, Tasks, Notizen, Templates und User, nach Kategorie gruppiert | Drazen | ✅ |

### Kommunikation & Benachrichtigungen

| Feature | Verantwortlich | Status |
|---|---|---|
| Live-Chat (privat und in Gruppen) über WebSockets | Drazen | ✅ |
| Chats, die mit einem Task oder einer Klasse verknüpft sind; zwei User haben immer genau einen Privatchat | Drazen | ✅ |
| Ungelesene Nachrichten pro Chat auf jedem Gerät; „Gelesen“ in Privatchats | Drazen | ✅ |
| In-App-Benachrichtigungen bei Deadlines, überfälligen Tasks, Kommentaren und Erwähnungen | Ereny | ✅ |
| E-Mail-Benachrichtigungen (tägliche Deadline-Erinnerung, Erwähnungen, Kommentare) und eine tägliche oder wöchentliche Zusammenfassung der ungelesenen Benachrichtigungen, mit Einstellungen pro User | Ereny | ✅ |
| Eigene E-Mails bzw. Fragen an alle Mitglieder oder an selbst definierte Gruppen schicken | Ereny | ❌ |

### Dokumente

| Feature | Verantwortlich | Status |
|---|---|---|
| Dateien hochladen, an Tasks anhängen, PDFs, Bilder und Text im Browser öffnen, herunterladen | Ereny | ✅ |
| Dateigröße auf 25 MB begrenzt (Frontend und Backend) | Ereny | ✅ |
| Dokumente mit anderen Usern teilen | Ereny | ❌ |

### Benutzer & Sicherheit

| Feature | Verantwortlich | Status |
|---|---|---|
| Registrierung mit E-Mail-Bestätigung und Login (JWT mit Refresh-Tokens und Logout) | Ereny / Drazen | ✅ |
| Login mit Google (OAuth 2.0) und Passwort-Reset per E-Mail | Ereny / Drazen | ✅ |
| Profilverwaltung (Name, Benutzername, E-Mail), Passwort ändern und Profilbild | Ereny / Drazen | ✅ |
| Rollen und Berechtigungen (RBAC) inkl. Admin-Oberfläche | Ereny | ✅ |
| Benutzerverwaltung für Admins (anlegen, bearbeiten, löschen; gelöschte Konten werden DSGVO-konform anonymisiert) | Drazen | ✅ |
| Systemkonfiguration für den Superuser: welche Berechtigungen jede Rolle hat | Drazen | ✅ |
| Rate-Limiting und Security-Header (`@nestjs/throttler`, `helmet`) | Drazen / Ereny | ✅ |
| Zwei-Faktor-Authentifizierung (TOTP mit Authenticator-App, Zurücksetzen durch Admins) | Ereny | ✅ |
| Als App installierbar (PWA: Manifest, Icons, eine Offline-Seite; keine Offline-Daten) | Drazen | ✅ |
| Produktivbetrieb mit Docker Compose (Datenbank, Backend, nginx; Backups, ein Smoke-Test in CI) | Drazen | ✅ |

### Schulverwaltung

| Feature | Verantwortlich | Status |
|---|---|---|
| Klassen, Abteilungen und Stundenpläne verwalten | Drazen / Ereny | ✅ |
| Notizen | Drazen / Ereny | ✅ |

## Tech-Stack

| Bereich | Technologien |
|---|---|
| Frontend | Vue 3, Vite, Pinia, Vue Router, Bootstrap 5, Chart.js, Socket.io-Client, vue-i18n (Deutsch und Englisch), Lucide-Icons, Inter; ein Designsystem aus Tokens (`frontend/src/styles/tokens.css`, hell und dunkel) und Grundbausteinen, siehe [frontend/README.de.md](frontend/README.de.md#designsystem-und-sprachen-147) |
| Backend | NestJS 12 (TypeScript), Passport (JWT, Google OAuth 2.0), Socket.io, Nodemailer, Swagger |
| Datenbank | PostgreSQL mit Prisma 7 (Migrationen und Seed unter `backend/prisma/`) |
| Tests | Vitest und Cypress (Frontend), Jest inkl. E2E-Tests (Backend) |
| CI | GitHub Actions bei jedem Push und PR: Lint, ungenutzter Code (`knip`), Abhängigkeitsregeln (`dependency-cruiser`), Unit-Tests mit Coverage-Schwellen, Build, Backend-E2E-Tests und die Restore-Probe |
| Handbücher | VitePress 2 (statische Website in einem eigenen nginx-Container unter `/help/`, mit einer JSON-Hilfe-API) |
| Diplomarbeit | LaTeX (`thesis/main.tex`) |

## Architektur

Das Backend ist nach fachlichen Domänen aufgebaut, nicht nach Datenbanktabellen: Jeder **Bounded Context** liegt in `backend/src/contexts/<context>/`, und `backend/src/shared/` enthält, was alle gemeinsam nutzen (Prisma-Client, Unit of Work, Konfigurationsprüfung, Socket.io-Transport).

| Context | Zuständig für |
|---|---|
| `identity-access` | Login, Tokens, 2FA, User, Rollen und Berechtigungen, Guards |
| `task-management` | Tasks, Mitglieder und ihre Rechte, Templates, Kommentare, Bewertungsbemerkungen, Aktivitätsprotokoll |
| `communication` | Chaträume und Nachrichten |
| `documents-notes` | Dokumente (inkl. Bewertung) und Notizen |
| `school-organization` | Klassen, Abteilungen, Fächer, Räume, Stundenpläne, Unterrichtseinheiten |
| `notifications` | In-App-Benachrichtigungen, E-Mail und ihre Einstellungen, Cronjobs |
| `reporting` | Dashboard-Metriken |

Jeder Context hat die Schichten `domain/`, `application/`, `infrastructure/` und `presentation/`. Ein anderer Context wird nur über seine `application/index.ts` angesprochen, und eine Task-Änderung wird mit ihrem Eintrag im Aktivitätsprotokoll in einer Transaktion gespeichert. `dependency-cruiser` prüft diese Regeln in der CI. Details (Englisch): [`backend/src/contexts/README.md`](backend/src/contexts/README.md).

Das Frontend hält die Daten in Pinia-Stores (`frontend/src/stores/`), die den einzigen HTTP-Client in `frontend/src/api/` nutzen; Views und Komponenten rufen die API nie direkt auf, was eine ESLint-Regel sicherstellt.

## Projekt lokal starten

Voraussetzungen: Node.js 24 (siehe `.nvmrc`) und eine laufende PostgreSQL-Datenbank.

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

In der `.env` mindestens diese Werte setzen:

- `DATABASE_URL`: z. B. `postgresql://postgres:postgres@localhost:5432/effsync?schema=public`
- `JWT_SECRET` (Pflicht: Ohne ihn und ohne `DATABASE_URL` startet das Backend nicht)
- `TWO_FACTOR_ENCRYPTION_KEY` (Pflicht): 64 Hex-Zeichen, z. B. von `openssl rand -hex 32`; es verschlüsselt die 2FA-Geheimnisse
- `GOOGLE_CLIENT_ID` und `GOOGLE_CLIENT_SECRET`: nur für den Google-Login nötig, siehe [`documents/GOOGLE_OAUTH_SETUP.md`](documents/GOOGLE_OAUTH_SETUP.md)

Danach Datenbank anlegen, mit Testdaten befüllen und den Server starten:

```bash
npx prisma migrate dev
npm run seed
npm run start:dev
```

Die API läuft unter `http://localhost:3000/api`, die Swagger-Dokumentation ebenfalls unter `http://localhost:3000/api`. In Produktion ist Swagger aus, außer mit `ENABLE_SWAGGER=true`.

In der Entwicklung verschickt das Backend keine echten E-Mails. Um sie anzusehen (Kommentare, Erwähnungen, Fristen, die Zusammenfassung, Passwort-Links), den Mail-Catcher Mailpit starten und in `.env` `DEV_SMTP_HOST=localhost` setzen; die Weboberfläche läuft unter `http://localhost:8025`. `npm run digest:now` verschickt die fälligen Zusammenfassungen sofort statt um 7 Uhr (`-- --monday` auch die wöchentlichen):

```bash
docker compose -f docker-compose.mailpit.yml up -d
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run frontend
```

Das Frontend läuft unter `http://localhost:5173`. Nach dem Seed kann man sich z. B. als Superuser mit dem Benutzernamen `adminadmin` und dem Passwort `password123` anmelden.

> Die Seed-Daten (`backend/prisma/seed.ts` und `backend/prisma/test-seed.ts`), samt dem Demo-Login oben, sind nur für Entwicklung, Demos und Tests gedacht. Eine Produktivdatenbank nie damit befüllen.

### Authentifizierung und CSRF

Die API authentifiziert jede Anfrage mit einem kurzlebigen Access-Token (ein JWT, 15 Minuten), den das Frontend im Header `Authorization: Bearer …` mitschickt. Der Refresh-Token (7 Tage) liegt nur im httpOnly-Cookie `effsync_rt` (`SameSite=Strict`, `Path=/api/auth`, in Produktion `Secure`). Kein Skript der Seite kann ihn lesen, und keine Antwort und keine URL enthält ihn.
- **Setzen:** Login, der Zwei-Faktor-Schritt, die Passwortänderung und der Google-Login setzen das Cookie.
- **Refresh:** `POST /api/auth/refresh` rotiert es und liefert einen neuen Access-Token.
- **Logout:** `POST /api/auth/logout` widerruft die Sitzung und löscht das Cookie.
- **Sitzungen:** `GET /api/auth/sessions` listet die eigenen aktiven Sitzungen mit ihrem Gerät (nur Browser und System, keine IP-Adresse) und markiert die des Cookies dieses Browsers; `DELETE /api/auth/sessions/:id` meldet eine ab. Beide brauchen den Access-Token. Das Profil zeigt sie im Tab „Sitzungen“.
- **Frontend:** Der Access-Token liegt nur im Speicher. Nach einem Reload holt das Frontend über das Cookie einen neuen; der Speicher des Browsers (`localStorage`, `sessionStorage`) enthält keinen Token und keine Benutzerdaten. Der einzige Eintrag sind die Scroll-Positionen von Vue Router (`vue-router:scroll` im `sessionStorage`, nur Pfade und Koordinaten).

**CSRF:**
- Alle Routen außer Refresh und Logout akzeptieren nur den Header, und den kann eine fremde Seite den Browser nicht mitschicken lassen. Die Sitzungsliste liest das Cookie zwar auch, aber nur, um die aktuelle Sitzung zu markieren, und braucht ebenfalls den Header.
- Die beiden Cookie-Routen schützt `SameSite=Strict`. Zusätzlich nehmen sie das Cookie nur vom Origin aus `FRONTEND_URL` an (Header `Origin`, sonst 403).
- Die Routen, die das Cookie setzen (Login, Zwei-Faktor-Schritt, Passwortänderung), lehnen Anfragen von einem fremden Origin ab. So kann keine fremde Seite einen Browser mit einem Konto ihrer Wahl anmelden (Login-CSRF). Beim Login passiert das vor der Passwortprüfung und dem Rate Limit, damit eine fremde Seite auch diese nicht verbrauchen kann.
- Den Google-Callback erreicht die Weiterleitung von Google, deshalb kann er den `Origin` nicht prüfen. Stattdessen legt jeder Start des Google-Logins einen zufälligen OAuth-`state` in das kurzlebige httpOnly-Cookie `effsync_oauth` (`SameSite=Lax`, damit es die Weiterleitung von Google zurück übersteht; `Path=/api/auth/google`, 10 Minuten) und schickt ihn an Google. Der Callback macht nur weiter, wenn Google denselben Wert zurückbringt, und prüft das, bevor der Code eingelöst wird; so kann die Callback-URL einer anderen Person keinen Browser anmelden. Ob der Start ein Login oder ein Passwort-Reset war, kommt ebenfalls aus diesem Cookie, nie aus der URL.
- CORS lässt ebenfalls nur `FRONTEND_URL` zu.
- Deshalb müssen **Frontend und API in Produktion auf einer Domain laufen**: Der Reverse Proxy unten liefert beides aus, und das Frontend ruft `/api` auf seinem eigenen Origin auf. Auf einer anderen Site würde der Browser das Cookie nie mitschicken.

Der Login akzeptiert den Benutzernamen oder die E-Mail-Adresse, sobald die Adresse bestätigt ist (siehe unten). Nach dem Google-Login setzt der Callback das Cookie und leitet ohne Token in der URL auf `/auth-callback` weiter; bei Usern mit Zwei-Faktor-Authentifizierung enthält das URL-Fragment nur die Challenge für den Code-Schritt. Ein fehlgeschlagener Google-Login (falscher `state`, Abbruch bei Google, fehlgeschlagener Code-Tausch) führt mit einer Meldung zurück zur Login-Seite; ein Konto, das mit einem anderen Google-Konto verknüpft ist oder dessen E-Mail-Adresse zu einem anderen Konto gehört, bekommt eine eigene Meldung.

Das einzige andere Cookie ist `effsync_lang`, die vor dem Login gewählte Sprache (für die Seite lesbar, kein Token, `SameSite=Lax`, ein Jahr). Keines der beiden braucht eine Einwilligung: Das Anmelde-Cookie ist technisch notwendig, das Sprach-Cookie funktional; eine Datenschutzerklärung sollte es erwähnen.

Das Ausrollen des Cookies (Issue #149) widerruft alle bestehenden Sitzungen (Migration `20261209100000_revoke_sessions_for_cookie`); alle melden sich einmal neu an.

### Zugriffsregeln aus dem Security-Review (#174)

Das Review in [SECURITY_REVIEW.md](SECURITY_REVIEW.md) hat zu diesen Regeln geführt; [SECURITY_PROGRESS.md](SECURITY_PROGRESS.md) nennt zu jeder den Test.

- **Registrierung:**
  - `POST /api/auth/register` antwortet immer mit `202` und derselben Antwort, egal ob die E-Mail-Adresse schon ein Konto hat. Ein vergebener Benutzername bleibt ein `409`.
  - Ein neues Konto bekommt einen Link auf `/verify-email`, 24 Stunden gültig. Bis zur Bestätigung antwortet der Login mit `403` und `error: "EMAIL_NOT_VERIFIED"` und schickt den Link noch einmal (höchstens alle 5 Minuten).
  - Hat die Adresse schon ein Konto, bekommt dessen Besitzer eine Mail darüber, und nichts wird angelegt.
  - Bestehende Konten und Konten, die Admins anlegen, gelten als bestätigt. Auch ein Passwort-Reset per E-Mail oder ein Google-Login bestätigt eine Adresse.
- **Google-Login mit einer Adresse, die schon ein Konto hat:** Das Konto wird verknüpft, sein Passwort gelöscht, seine Sitzungen und seine 2FA beendet. Wer die Adresse vorher registriert hat, behält so keinen Zugang. Das Profil verweist danach auf „Passwort vergessen“, um ein Passwort zu setzen.
- **Tasks ändern** (`PATCH /api/tasks/:id`):
  - der Ersteller (auch eines übergeordneten Tasks), Admins und Superuser ändern alles;
  - Mitglieder mit W ändern alles außer der Frist, der zugewiesenen Person und dem übergeordneten Task;
  - die zugewiesene Person und Mitglieder ohne W setzen nur Status und Fortschritt.
- **Dokumente:**
  - Lehrkräfte sehen die Dokumente eines Tasks nur, wenn sie den Task sehen. Eigene, geteilte und Dokumente ohne Task bleiben wie bisher. Admins und Superuser sehen alles.
  - Dateien gibt es nur über `GET /api/documents/:id/download`; `UPLOAD_DIR` wird nicht als Ordner ausgeliefert.
  - Der Typ eines Uploads kommt aus seiner Endung, und PDFs und Bilder müssen wirklich sein, was ihr Name sagt. Der Browser öffnet PDFs, Bilder und Textdateien, alles andere wird heruntergeladen. Downloads tragen `Content-Security-Policy: sandbox`.
- **Erwähnungen:** Eine `@Erwähnung` schickt nur jemandem eine Mail, der den Task sieht.
- **Superuser-Konten:** Nur ein Superuser ändert 2FA, Rollen oder direkte Berechtigungen eines Superusers.
- **Rollen:** Das Backend liest die Rolle bei jeder Anfrage aus der Datenbank; eine entzogene Rolle zählt sofort.
- **Live-Verbindungen:** Ein WebSocket gehört zu einer Sitzung. Er endet, wenn diese abgemeldet wird, wenn sich das Passwort ändert oder 2FA eingeschaltet wird und wenn sein Access-Token abläuft.
- **Header:** nginx schickt mit der App eine CSP (`script-src 'self'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY` und `nosniff` (`frontend/security-headers.conf`).

### Produktion: HTTPS hinter einem Reverse Proxy

Im Produktivbetrieb (`NODE_ENV=production`) erwartet das Backend einen vorgeschalteten Reverse Proxy (z. B. nginx oder Traefik), der TLS terminiert und `X-Forwarded-Proto` setzt. Die App vertraut dem ersten Proxy (`TRUST_PROXY` legt fest, wie vielen; das Docker-Setup unten hat zwei), leitet jede Anfrage, die über unverschlüsseltes HTTP kam, mit `308` (Methode und Body bleiben erhalten) auf denselben Pfad unter `PUBLIC_URL` um, die öffentliche `https://`-Adresse des Backends, die im Produktivbetrieb Pflicht ist, und sendet HSTS-Header. Ohne einen solchen Proxy gilt jede Anfrage als HTTP und wird umgeleitet. Weil die App den Headern `X-Forwarded-For` und `X-Forwarded-Proto` des Proxys vertraut, darf der Backend-Port (3000) nur über den Proxy erreichbar sein, nicht veröffentlicht oder im Netz offen: sonst kann ein Client seine IP-Adresse am Rate Limit vorbei fälschen und die Umleitung umgehen. `THROTTLE_LIMIT` legt fest, wie viele Anfragen eine IP-Adresse pro Minute stellen darf (Standard 10), `AUTH_THROTTLE_LIMIT` dasselbe für Anmeldung, Registrierung, Passwort und 2FA (Standard 20); teilen sich die Benutzer eine öffentliche Adresse, etwa hinter dem NAT einer Schule, müssen die Werte entsprechend höher sein. Fünf fehlgeschlagene Anmeldungen sperren ein Konto für 15 Minuten, egal von welcher Adresse.

**Als App installieren (PWA, Issue #170):** Browser bieten das Installieren von EffSync (Chrome und Edge in der Adressleiste oder im Menü, Samsung Internet im Menü, Safari auf iOS mit „Zum Home-Bildschirm“) nur auf einem sicheren Origin an: HTTPS, oder `localhost` in der Entwicklung. Der Proxy muss `/sw.js`, `/manifest.webmanifest` und `/offline.html` im Wurzelverzeichnis der Frontend-Domain ausliefern, wo der Build sie ablegt. Der Service Worker speichert nur die Offline-Seite; jede API-Anfrage geht an den Server.

### Deployment mit Docker

`docker-compose.prod.yml` (Issue #173, Plan in [DOCKER_GOALS.md](DOCKER_GOALS.md)) betreibt EffSync mit vier Containern:
- **`db`**: PostgreSQL 17, die Daten liegen auf dem Volume `db-data`
- **`backend`**: Bei jedem Start spielt es die Migrationen ein, schreibt die Grunddaten und startet die API. Grunddaten sind die Rollen, die Rechte und einmalig der erste Superuser. Hochgeladene Dateien und Profilbilder liegen in der Datenbank, das Datenbank-Backup enthält sie also; das Volume `uploads` hält nur Dateien älterer Versionen. Der Container läuft in der Zeitzone der Schule (`TZ`, Standard `Europe/Vienna`), damit Erinnerungen um 08:00 Ortszeit kommen.
- **`frontend`**: nginx liefert die App aus und leitet `/api` und `/socket.io` an das Backend weiter, `/help/` an `docs`. Es ist der einzige Container mit Port.
- **`docs`**: die Handbücher und ihre Hilfe-API unter `/help/` (siehe [Handbücher](#handbücher)).

HTTPS bleibt bei deinem Reverse Proxy, der auf diesen Port weiterleitet.

Nötig sind Docker Engine mit dem Compose-Plugin (v2) und ein Reverse Proxy mit Zertifikat für die Domain.

1. **Konfigurieren:**
   ```bash
   cp .env.prod.example .env.prod && chmod 600 .env.prod
   ```
   Ausfüllen:
   - `PUBLIC_URL`, die öffentliche `https://`-Adresse
   - die Secrets (`openssl rand -hex 24` für `POSTGRES_PASSWORD`, `openssl rand -hex 32` für `JWT_SECRET` und `TWO_FACTOR_ENCRYPTION_KEY`)
   - den ersten Superuser (`INITIAL_SUPERUSER_*`)
   - SMTP
   - Google (das Backend braucht Werte auch ohne Google-Anmeldung; Platzhalter genügen)
   - `TZ`, nur wenn die Schule nicht in der Wiener Zeitzone ist

   `.env.prod` kommt nie ins Git.
2. **Starten:**
   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
   ```
   Der Stack lauscht auf `127.0.0.1:8080` (`EFFSYNC_BIND`, `EFFSYNC_PORT`).
3. **Reverse Proxy:** Die Domain auf diesen Port weiterleiten und die Forwarding-Header mitgeben. Mit nginx:
   ```nginx
   location / {
     proxy_pass http://127.0.0.1:8080;
     proxy_http_version 1.1;
     proxy_set_header Host $host;
     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
     proxy_set_header X-Forwarded-Proto $scheme;
     proxy_set_header Upgrade $http_upgrade;
     proxy_set_header Connection "upgrade";
     proxy_read_timeout 1h;
     client_max_body_size 26m;
   }
   ```
   Mit Caddy genügt `reverse_proxy 127.0.0.1:8080`.
   - Das Backend vertraut zwei Proxys, deinem und dem nginx des Frontends (`TRUST_PROXY=2`), damit seine Rate Limits die Adresse jedes Clients sehen.
   - Den Port nicht auf einer öffentlichen Schnittstelle veröffentlichen: Wer ihn direkt erreicht, könnte diese Header fälschen.
4. **Erste Anmeldung:** Als `INITIAL_SUPERUSER_USERNAME` anmelden, im Profil das Passwort ändern, dann `INITIAL_SUPERUSER_PASSWORD` aus `.env.prod` löschen. Ein Superuser wird nur angelegt, solange es keinen gibt; spätere Starts ändern nichts.

**Betrieb** (jeder Befehl mit `docker compose -f docker-compose.prod.yml --env-file .env.prod`):

| Aufgabe | Befehl |
|---|---|
| Status und Health | `… ps` |
| Logs | `… logs -f backend` (oder `frontend`, `docs`, `db`) |
| Stoppen (Daten bleiben) | `… down` |
| Update | `git pull`, dann `… up -d --build`; das Backend spielt neue Migrationen beim Start ein |
| Sichern | `… run --rm backup` schreibt `effsync-<Zeit>.dump` nach `./backups` (`BACKUP_HOST_DIR`, aufbewahrt `BACKUP_KEEP_DAYS` Tage) |
| Wiederherstellen | `… stop backend`, dann `… run --rm backup /scripts/restore.sh /backups/<Datei>.dump` (fragt nach dem Datenbanknamen `effsync`), dann `… start backend` |
| Alles löschen, auch die Daten | `… down -v` |

- Die Dumps gehören root und sind nur für root lesbar, weil sie Passwort-Hashes enthalten.
- `.env.prod` ebenfalls sichern, vor allem `TWO_FACTOR_ENCRYPTION_KEY`.
- CI baut bei jedem Pull Request die Images, startet den Stack und prüft ihn mit `scripts/docker-smoke.mjs` über nginx. Geprüft werden Anmeldung, Live-Verbindung, eine Aufgabe, ein Upload und dass die Daten `down` und `up` überstehen.

### Handbücher

Das Benutzerhandbuch (Deutsch und Englisch) und das Betriebshandbuch (Englisch) sind eine [VitePress](https://vitepress.dev)-Website in `docs/` (Issues #49 und #50, Plan in [DOCS_GOALS.md](DOCS_GOALS.md), Details in [docs/README.md](docs/README.md)):

- **Wo:** unter `/help/` der App, ausgeliefert vom Container `docs` (nginx, statische Dateien, keine Datenbank). In der Entwicklung liefert `cd docs && npm run dev` sie auf Port 5174 aus, und Vite leitet `/help` dorthin weiter.
- **In der App:** das Fragezeichen neben den Benachrichtigungen („Hilfe“) und „Hilfe“ auf den Anmeldeseiten öffnen die Seite zum aktuellen Bildschirm, in der eigenen Sprache.
- **Hilfe-API:** `GET /help/api/v1/pages.json` listet jede Seite mit Sprache, Titel, Beschreibung, URL, Abschnitten und den Bildschirmen der App (`appRoutes`), die sie erklärt. Statisches, versioniertes JSON, von anderen Origins lesbar (CORS `*`), damit ein anderes Werkzeug oder ein Chatbot in die Handbücher verlinken kann.
- **Beschriftungen:** Die Handbücher nehmen die Namen der Knöpfe und Felder aus `frontend/src/locales/` und stimmen so immer mit der App überein; ein unbekannter Schlüssel lässt den Build scheitern. CI baut die Website und prüft, dass jeder Bildschirm der App in beiden Sprachen eine Seite hat.
- **Betriebshandbuch** (#180): ein Tutorial für die erste Installation, Runbooks (Update, Rollback, Backup und Wiederherstellung, Umzug, Reverse Proxy, Mail, Secrets, 2FA, Rate Limits, Überwachung, Fehlersuche), jedes am Produktions-Stack durchgespielt und datiert, und eine Referenz mit der Konfiguration, der REST-API aus dem OpenAPI-Dokument und dem Code aus seinen Doc-Kommentaren (TypeDoc); die Referenzen werden generiert, und CI schlägt fehl, wenn sie veraltet sind. Es kommt nur mit `DOCS_OPERATIONS=true` in `.env.prod` ins Image und ist damit standardmäßig nicht öffentlich; lesbar ist es immer in `docs/src/en/operations/`.

### Backup und Wiederherstellung (Runbook)

Backup und Wiederherstellung (UC-41) sind Aufgabe des Superusers: Er führt diese Skripte als Betreiber des Servers aus; eine Backup-Funktion in der App gibt es nicht (Entscheidung Q7). Die Skripte erstellen einen vollständigen logischen Dump im Custom-Format von PostgreSQL (`documents/AP7-6.md`). Sie brauchen die PostgreSQL-Client-Werkzeuge mindestens in der Hauptversion des Servers (17); `PG_BINDIR` zeigt auf sie, falls eine andere Version zuerst im `PATH` steht. `DATABASE_URL` ist die des Backends.

**Sichern** (täglich, z. B. mit einem systemd-Timer oder cron):

```bash
cd backend
DATABASE_URL=postgresql://… BACKUP_DIR=/var/backups/effsync BACKUP_KEEP_DAYS=14 scripts/backup.sh
```

Es schreibt `effsync-<UTC-Zeit>.dump` (standardmäßig nach `backend/backups`, das git ignoriert), nur für den Eigentümer lesbar, liest das ganze Archiv zur Prüfung wieder, löscht die Dumps in diesem Ordner, die älter als `BACKUP_KEEP_DAYS` Tage sind, und gibt den Dateinamen aus. Das Passwort aus `DATABASE_URL` geht als `PGPASSWORD` an die PostgreSQL-Werkzeuge, nicht über die Kommandozeile. Die Dumps zusätzlich vom Server wegkopieren (z. B. mit `rclone`); ein Dump auf derselben Platte übersteht deren Ausfall nicht. Bei einem Dump pro Tag gehen höchstens die Daten eines Tages verloren (RPO 24 h).

**Wiederherstellen:**

1. Das Backend stoppen, damit während der Wiederherstellung niemand schreibt.
2. `DATABASE_URL=postgresql://… scripts/restore.sh /var/backups/effsync/effsync-<Zeit>.dump` ausführen; es zeigt Datenbank und Server und verlangt zur Bestätigung den Datenbanknamen. Das Schema `public` wird mit allem darin gelöscht, auch Tabellen späterer Migrationen, und aus dem Dump neu angelegt, in einer Transaktion: Entweder ist die Datenbank danach der Dump, oder nichts ändert sich.
3. Das Backend in der Version des Backups starten (seine Migrationen müssen zum Dump passen), dann anmelden und einige Aufgaben prüfen.

**Probe:** Die CI führt `scripts/restore-drill.sh` bei jedem Pull Request und Push auf `main` und `development` aus: Es sichert die befüllte Testdatenbank, stellt sie in einer frischen wieder her und vergleicht Schema, Daten (samt Sequenzen) und die Zeilenzahl jeder Tabelle, prüft, dass eine Wiederherstellung ohne Bestätigung nichts schreibt, und stellt sie noch einmal über geänderte Daten und eine neuere Tabelle her. Es läuft nur auf einer Datenbank, deren Name auf `_test` endet. Lokal: `DATABASE_URL=postgresql://postgres:postgres@localhost:5433/effsync_test scripts/restore-drill.sh` bei laufender Testdatenbank.

### Zwei-Faktor-Authentifizierung

Benutzer schalten 2FA in ihrem Profil (Reiter Sicherheit) ein: Das Backend erzeugt ein TOTP-Geheimnis und zeigt es als QR-Code für eine Authenticator-App (z. B. Google Authenticator); der erste 6-stellige Code schaltet es ein. Danach beantwortet `POST /api/auth/login` ein richtiges Passwort mit `{ two_factor_required: true, challenge_token }` statt mit Tokens, und `POST /api/auth/2fa/verify` mit der Challenge und dem aktuellen Code liefert den Access-Token und setzt das Refresh-Cookie; ein falscher Code ergibt `401`, nach 5 Minuten verfällt die Challenge (neu anmelden). Jeder Code gilt einmal, und nach fünf falschen Codes hintereinander ist die Prüfung 15 Minuten gesperrt. Die Anmeldung mit Google fragt den Code genauso ab. Das Einschalten von 2FA beendet die anderen Sitzungen des Benutzers.

Die Geheimnisse werden mit `TWO_FACTOR_ENCRYPTION_KEY` verschlüsselt gespeichert (AES-256-GCM). Den Schlüssel getrennt von den Datenbank-Dumps sichern: Ohne ihn lässt sich die 2FA einer wiederhergestellten Datenbank nicht lesen, und jeder Benutzer muss sie zurücksetzen lassen.

**Zurücksetzen durch einen Admin** (Handy verloren, Wiederherstellungscodes gibt es nicht): Ein Admin mit `manage_users` ruft `DELETE /api/users/<id>/two-factor` auf; der Benutzer meldet sich dann nur mit dem Passwort an und kann 2FA neu einrichten. Ohne die API kann der Betreiber dasselbe in der Datenbank tun: `DELETE FROM user_two_factor WHERE user_id = <id>;`.

### Tests

```bash
(cd backend  && npm test)
(cd frontend && npm test && npm run test:e2e:dev)   # Cypress gegen den laufenden Dev-Server
```

Die Backend-E2E-Tests laufen gegen eine eigene, wegwerfbare PostgreSQL-Datenbank, nie gegen die aus `backend/.env`. Vor dem Start setzen sie diese Datenbank mit `prisma migrate reset --force` zurück und befüllen sie aus `prisma/test-seed.ts`:

```bash
cd backend
docker compose -f docker-compose.test.yml up -d   # Testdatenbank auf Port 5433
npm run test:e2e
docker compose -f docker-compose.test.yml down
```

Die Verbindung steht in `backend/.env.test`. Das Setup verweigert den Lauf gegen eine Datenbank, deren Name nicht auf `_test` endet.

Weitere Details zum Backend stehen in [`backend/README.md`](backend/README.md).

## Dokumentation

- [Projektübersicht](documents/Projekt-Uebersicht.md)
- [Git-Workflow](documents/git-flow.md)
- [Rollen und Berechtigungen](documents/RBAC_ABAC.md)
- [ERD (dbdiagram.io)](https://dbdiagram.io/d/685e55b0f413ba3508290b48)

Die Handbücher liegen in `docs/src/`: das [Benutzerhandbuch](docs/src/manual/quick-start.md) auf Deutsch ([Englisch](docs/src/en/manual/quick-start.md)) und das [Betriebshandbuch](docs/src/en/operations/index.md); in einer laufenden App unter `/help/` (siehe [Handbücher](#handbücher)).

Das Backend-Refactoring, das den Code an die Diplomarbeit angeglichen hat, ist auf Englisch dokumentiert:

- [GOALS.md](GOALS.md): Zielarchitektur, Meilensteine und Entscheidungen
- [PROGRESS.md](PROGRESS.md): was jeder Meilenstein geändert hat und wie es geprüft wurde
- [THESIS_ALIGNMENT.md](THESIS_ALIGNMENT.md): jede Aussage der Diplomarbeit mit ihrem Stand im Code
- [UNUSED_CODE.md](UNUSED_CODE.md): ungenutzter Code, der entfernt oder umgesetzt wurde

## Vergleichbare Systeme

- [Smartsheet](https://www.smartsheet.com/)
- [Quickbase](https://www.quickbase.com/)
- [Jira](https://www.atlassian.com/de/software/jira)

## Lizenz

Copyright © 2025–2026 Dražen Plavšić, Ereny Micail

- **Quellcode** (`backend/`, `frontend/` und alles, was unten nicht genannt ist): [MIT](LICENSE)
- **Diplomarbeit, Dokumentation und Logos** (`thesis/`, `documents/`, `logos/`): [CC BY-NC-ND 4.0](LICENSE-CC-BY-NC-ND-4.0.txt). Weitergabe mit Namensnennung ist erlaubt, aber nicht kommerziell und nicht in veränderter Form.
