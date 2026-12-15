# EffSync Frontend

Die Web-App von EffSync, gebaut mit **Vue 3**, **Vite**, **Pinia**, **Vue Router** und **Bootstrap 5**, auf Deutsch und Englisch. Wie das ganze Projekt gestartet wird, steht im [Haupt-README](../README.de.md). English: [README.md](README.md).

## Erste Schritte

```bash
npm install
cp .env.example .env
npm run frontend          # http://localhost:5173, braucht das Backend auf Port 3000
```

Nach dem Seed des Backends kannst du dich zum Beispiel als Superuser `adminadmin` mit dem Passwort `password123` anmelden (nur für die Entwicklung).

`VITE_API_URL` und `VITE_WS_URL` in `.env` zeigen auf das Backend. Ohne sie spricht die App mit ihrem eigenen Origin, wie hinter einem Reverse Proxy oder über Vites Dev-Proxy (`vite.config.js` leitet `/api` und `/socket.io` weiter). `src/config/urls.js` ist das einzige Modul, das diese Adressen kennt.

**Hilfe (#49, #50):** Das Fragezeichen neben den Benachrichtigungen („Hilfe“) und „Hilfe“ auf den Anmeldeseiten öffnen die Handbücher unter `/help/`, auf der Seite zum aktuellen Bildschirm (`src/stores/helpStore.js` liest `/help/api/v1/pages.json` und nimmt die Seite, deren `appRoutes` die Route nennen). Vite leitet `/help` an den Dev-Server der Handbücher auf Port 5174 weiter (`cd ../docs && npm run dev`); ohne ihn öffnet der Link eine Fehlerseite. `VITE_HELP_URL` lässt den Link woanders hin zeigen, etwa auf einen anderen Host.

**Ohne Backend:** `npm run dev` startet neben Vite eine `json-server`-Mock-API (`mockdb.json`, Port 3001). Dafür `VITE_DEV_MODE=true` in `.env` setzen.

## Aufbau

```
src/
├── api/           der HTTP-Client (httpClient.js) und ein Modul pro Backend-Bereich
├── stores/        Pinia-Stores: globale (Auth, Einstellungen, Suche, Benachrichtigungen, Metriken)
│   └── entities/  Entitäts-Stores (Aufgaben, Chats, Dokumente, Notizen, Benutzer, ...)
├── views/         eine Komponente pro Route
├── components/    UI-Komponenten, nach Funktion gruppiert (Aufgaben, Chat, Kalender, Admin, ...)
│   └── ui/        die Grundbausteine des Designsystems (Buttons, Felder, Chips, Dialog, Menü, ...)
├── composables/   geteilte Logik (Kalender, Chat, Aufgabenfilter und -prüfung)
├── router/        Routen und die Auth- und Rollen-Guards
├── config/        Backend-URLs, Prioritäten, Aufgabenstatus
├── styles/        tokens.css (jede Farbe), base.css, bootstrap-theme.css
├── locales/       de.json und en.json, die Texte der Oberfläche
└── i18n.js        vue-i18n (Deutsch als Standard und Rückfallsprache)
```

Daten fließen **View/Komponente → Store → `api/` → Backend**. Views und Komponenten rendern nur und rufen Stores auf; sie importieren nie aus `@/api/` und rufen `fetch` nie direkt auf, was eine ESLint-Regel `no-restricted-imports` erzwingt. Es gibt genau eine axios-Instanz (`src/api/httpClient.js`), die den Access-Token mitschickt und ihn erneuert, wenn er abläuft.

## Designsystem und Sprachen (#147)

- **Farben nur aus Tokens:** `src/styles/tokens.css` enthält jede Farbe, hell als Standard und dunkel unter `[data-theme="dark"]` auf `<html>`, das `settingsStore` aus dem Theme des Benutzers setzt. Der Dark Mode ist nur dieser zweite Satz Werte; keine Komponente hat eigene Regeln dafür. Die Variablen von Bootstrap zeigen auf die Tokens (`bootstrap-theme.css`). Schrift: Inter (selbst gehostet); Icons: `@lucide/vue`.
- **Grundbausteine:** `src/components/ui/` (`UiButton`, `UiField`, `UiInput`, `UiSelect`, `UiSegmented`, `UiToggle`, `UiTabs`, `StatusChip`, `PriorityFlag`, `DueChip`, `UiDialog`, `UiNameConfirmDialog`, `UiMenu`, `UiEmptyState`, ...). In der Entwicklung zeigt `/ui-katalog` alle in jedem Zustand. Neue Komponenten verwenden keine Klassennamen von Bootstrap (`row`, `card`, `btn`, ...).
- **Deutsch und Englisch:** Jeder Text der Oberfläche kommt über vue-i18n aus `src/locales/de.json` und `en.json` (`useI18n()` / `t('key')`). Deutsch ist Standard und Rückfallsprache. Die Sprache jedes Benutzers wird am Server gespeichert (`GET/PATCH /api/users/me/settings`, `language`). Vor der Anmeldung gilt die letzte Wahl dieses Browsers. Texte aus dem Backend (E-Mails, Benachrichtigungen, Servermeldungen) bleiben deutsch.

## Skripte

| Skript | Was es tut |
|---|---|
| `npm run frontend` | Vite-Dev-Server auf Port 5173 |
| `npm run dev` | Dev-Server plus die `json-server`-Mock-API |
| `npm run build` / `npm run preview` | Produktions-Build nach `dist/` und eine lokale Vorschau davon |
| `npm test` / `npm run test:ui` | Vitest im Watch-Modus / mit seiner Browser-Oberfläche |
| `npm run test:coverage` | Vitest einmal, mit den Coverage-Schwellen aus `vite.config.js` |
| `npm run test:e2e` | Cypress headless mit den Standard-Timeouts, für einen Preview-Build (`npm run build && npm run preview`) wie in CI |
| `npm run test:e2e:dev` / `npm run test:e2e:open` | Cypress headless / interaktiv mit 15-s-Timeouts, für den laufenden Dev-Server, dessen erste Seitenaufrufe so lange dauern können |
| `npm run lint` / `npm run lint:fix` | ESLint ohne / mit Autofix |
| `npm run knip` | meldet ungenutzte Dateien, Exporte und Abhängigkeiten |

## Tests

- **Komponenten- und Store-Tests** (Vitest, `*.spec.js` neben dem Code). CI verlangt mindestens 90 % Coverage für `authStore.js`, `taskStore.js` und `httpClient.js` und 75 % für die Router-Guards.
- **Cypress** (`cypress/e2e/`): Aufgabe erstellen, Dokumente, Benachrichtigungen, E-Mail-Einstellungen, der Google-Login-Callback, die Sitzung ohne Browser-Speicher, der Stunden-Editor und die ungelesenen Chat-Nachrichten mit „Gelesen“. Sie laufen in CI (Job `frontend-e2e`) in Chrome und in Edge (#158) gegen einen Preview-Build (`vite build`, dann `vite preview`) und ein Backend auf der befüllten Testdatenbank.
  - `create-task.cy.js`, `session-storage.cy.js`, `lesson-editor.cy.js` und `chat-unread.cy.js` melden sich wirklich an und sprechen mit diesem Backend.
    - `cy.loginAs(role)` meldet jeden Seed-Benutzer einmal pro Lauf an; der Login erlaubt 3 Versuche pro Minute.
    - Die Sitzung ist das httpOnly-Refresh-Cookie, das jeder Seitenaufruf rotiert (#149). Deshalb merkt sich der Befehl pro Rolle das neueste Cookie (`cy.task`, nach jedem Test) und setzt es für den nächsten wieder ein.
  - `session-storage.cy.js` (#149) prüft, dass ein Reload angemeldet bleibt und der Logout die Sitzung beendet, wobei `localStorage` und `sessionStorage` immer leer sind. Außerdem prüft es, dass die auf der Login-Seite gewählte Sprache im Cookie `effsync_lang` landet.
  - `accessibility.cy.js` (Issue #47) öffnet jede Route gegen dieses Backend, hell und dunkel am Laptop und hell am Telefon, und prüft sie mit axe-core nach WCAG 2.0/2.1 A und AA (`cy.checkA11y(label)`). Jeder Verstoß lässt den Job scheitern, und das Log nennt die Regel und die Elemente.
  - Die anderen Specs sind vollständig gestubbt: `cy.isolateFromBackend()` macht aus jedem nicht gestubbten `/api`-Aufruf einen Netzwerkfehler, und `cy.visitAs(path, user)` öffnet eine Seite mit einer erfundenen Sitzung (ein gestubbtes `POST /auth/refresh`).
  - Lokal: Backend auf der Testdatenbank und Frontend wie unten unter „Screenshots“ starten, dann `npm run test:e2e:dev -- --browser chromium`. Für den Aufbau wie in CI das Frontend mit gesetztem `VITE_API_URL` und `VITE_WS_URL` bauen, mit `npm run preview -- --port 5173` ausliefern und `npm run test:e2e -- --browser chromium` starten. Cypress' eingebauter Electron-Browser zeichnet in Headless-Umgebungen manchmal keinen Text.
  - Seite und API müssen auf demselben Host laufen: hier `localhost`, in CI `127.0.0.1`. Nur dort gilt das `SameSite=Strict`-Cookie als same-site; Ports spielen keine Rolle. Andere Adressen: `CYPRESS_baseUrl`, `CYPRESS_apiUrl` (`cypress.config.js` gibt es den Specs als `Cypress.expose('apiUrl')` weiter); `FRONTEND_URL` im Backend muss genau der Origin von `CYPRESS_baseUrl` sein, sonst antworten die Cookie-Routen mit 403.

## Prüfungen für das Redesign (#147)

| Skript | Was es tut |
|---|---|
| `npm run check:size` | schlägt fehl, wenn eine `.vue`-Datei in `src/` mehr als 800 Zeilen hat |
| `npm run check:colors` | schlägt fehl, wenn eine Farbe als Literal (Hex, `rgb()`, `hsl()`, ein benannter Farbwert, auch in camelCase-Style-Objekten) außerhalb von `src/styles/tokens.css` steht; Kommentare und `rgb(var(--token))` zählen nicht. Es gibt keine Baseline (#147 FE17): Jede Farbe kommt aus den Tokens |
| `npm run check:i18n` | schlägt fehl, wenn sich `de.json` und `en.json` in ihren Schlüsseln unterscheiden oder ein Schlüssel nirgends verwendet wird. Rohtext in Templates lässt `npm run lint` scheitern (ESLint `@intlify/vue-i18n/no-raw-text`, jede `.vue`-Datei, seit #147 FE17 ohne Baseline) |
| `npm run screenshots` | Screenshots von Routen bei 320, 375, 768 und 1440 px in hellem und dunklem Modus, mit einem `report.json` zu Überlauf über den rechten Rand, axe-core (WCAG 2.0/2.1 A und AA) und der Tab-Reihenfolge |
| `npm run icons` | rendert die App-Icons in `public/icons/` aus `public/EffSync.svg` mit Chromium aus Playwright (#170); nach einer Logo-Änderung neu ausführen |

Alle laufen in CI außer den Screenshots, die ein laufendes Backend brauchen, und den Icons, die im Repo liegen.

### Screenshots

Das Skript meldet sich über das Login-Formular als die Seed-Benutzer an (`adminadmin`, `alehrerin`, `ffuchs`) und ändert deren Theme-Einstellung. Es muss deshalb gegen die **wegwerfbare Testdatenbank** laufen, nie gegen die Entwicklungsdatenbank.

Es meldet sich pro Rolle einmal an. Jeder Seitenaufruf rotiert das httpOnly-Refresh-Cookie (#149), deshalb merkt sich das Skript pro Rolle das neueste Cookie für die nächste Seite; seine API-Aufrufe holen den Access-Token wie die App über `POST /auth/refresh`.

```bash
# 1. die Testdatenbank (bei jedem Start leer) mit Schema und Seed
cd backend
docker compose -f docker-compose.test.yml up -d --wait
set -a && . ./.env.test && set +a
npx prisma migrate deploy && npx prisma db seed
npm run build && node dist/src/main.js          # die API auf Port 3001

# 2. das Frontend dagegen (zweites Terminal)
cd frontend
VITE_API_URL=http://localhost:3001/api VITE_WS_URL=http://localhost:3001 npx vite --port 5173

# 3. die Screenshots (drittes Terminal); Browser einmalig: npx playwright install chromium firefox
npm run screenshots -- --routes /login,/dashboard,student:/tasks --out screenshots/my-run
```

Optionen: `--base` und `--api` (die Adresse von Frontend und API, standardmäßig `http://localhost:5173` und `http://localhost:3001/api`; auf demselben Host, siehe Cypress oben; `FRONTEND_URL` im Backend muss genau der Origin von `--base` sein, sonst bekommt der Login 403), `--routes` (ein Pfad oder `rolle:pfad` mit den Rollen `superuser`, `admin`, `teacher`, `student`, oder `public` für einen beliebigen Pfad ohne Anmeldung; Standard ist `teacher`), `--widths`, `--themes`, `--lang de|en`, `--browser firefox`, `--full` (ganze Seite), `--strict` (Exit-Code 1 bei Überlauf, axe-Verstößen oder Fokus-Stopps ohne sichtbaren Stil). Der Ausgabeordner `screenshots/` wird nicht committet.

## Lizenz

MIT, siehe [`LICENSE`](../LICENSE).
