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
| `npm run test:e2e` / `npm run test:e2e:open` | Cypress headless / interaktiv, gegen den laufenden Dev-Server |
| `npm run lint` / `npm run lint:fix` | ESLint ohne / mit Autofix |
| `npm run knip` | meldet ungenutzte Dateien, Exporte und Abhängigkeiten |

## Tests

- **Komponenten- und Store-Tests** (Vitest, `*.spec.js` neben dem Code). CI verlangt mindestens 90 % Coverage für `authStore.js`, `taskStore.js` und `httpClient.js` und 75 % für die Router-Guards.
- **Cypress** (`cypress/e2e/`): Aufgabe erstellen, Dokumente, Benachrichtigungen, E-Mail-Einstellungen und der Google-Login-Callback. Sie laufen in CI (Job `frontend-e2e`) gegen den Vite-Dev-Server und ein Backend auf der befüllten Testdatenbank.
  - `create-task.cy.js` meldet sich wirklich an (`cy.login(role)` mit einem Seed-Benutzer) und spricht mit diesem Backend.
  - `accessibility.cy.js` (Issue #47) öffnet jede Route gegen dieses Backend, hell und dunkel am Laptop und hell am Telefon, und prüft sie mit axe-core nach WCAG 2.0/2.1 A und AA (`cy.checkA11y(label)`). Jeder Verstoß lässt den Job scheitern, und das Log nennt die Regel und die Elemente.
  - Die anderen Specs sind vollständig gestubbt: `cy.isolateFromBackend()` macht aus jedem nicht gestubbten `/api`-Aufruf einen Netzwerkfehler, und `cy.visitAs(path, user)` öffnet eine Seite mit einer erfundenen Sitzung.
  - Lokal: Backend auf der Testdatenbank und Frontend wie unten unter „Screenshots“ starten, dann `npx cypress run --browser chromium`. Cypress' eingebauter Electron-Browser zeichnet in Headless-Umgebungen manchmal keinen Text.

## Prüfungen für das Redesign (#147)

| Skript | Was es tut |
|---|---|
| `npm run check:size` | schlägt fehl, wenn eine `.vue`-Datei in `src/` mehr als 800 Zeilen hat |
| `npm run check:colors` | schlägt fehl, wenn eine Farbe als Literal (Hex, `rgb()`, `hsl()`, ein benannter Farbwert, auch in camelCase-Style-Objekten) außerhalb von `src/styles/tokens.css` steht; Kommentare und `rgb(var(--token))` zählen nicht. Es gibt keine Baseline (#147 FE17): Jede Farbe kommt aus den Tokens |
| `npm run check:i18n` | schlägt fehl, wenn sich `de.json` und `en.json` in ihren Schlüsseln unterscheiden oder ein Schlüssel nirgends verwendet wird. Rohtext in Templates lässt `npm run lint` scheitern (ESLint `@intlify/vue-i18n/no-raw-text`, jede `.vue`-Datei, seit #147 FE17 ohne Baseline) |
| `npm run screenshots` | Screenshots von Routen bei 320, 375, 768 und 1440 px in hellem und dunklem Modus, mit einem `report.json` zu Überlauf über den rechten Rand, axe-core (WCAG 2.0/2.1 A und AA) und der Tab-Reihenfolge |

Alle laufen in CI außer den Screenshots, die ein laufendes Backend brauchen.

### Screenshots

Das Skript meldet sich über das Login-Formular als die Seed-Benutzer an (`adminadmin`, `alehrerin`, `ffuchs`) und ändert deren Theme-Einstellung. Es muss deshalb gegen die **wegwerfbare Testdatenbank** laufen, nie gegen die Entwicklungsdatenbank:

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

Optionen: `--routes` (ein Pfad oder `rolle:pfad` mit den Rollen `superuser`, `admin`, `teacher`, `student`, oder `public` für einen beliebigen Pfad ohne Anmeldung; Standard ist `teacher`), `--widths`, `--themes`, `--lang de|en`, `--browser firefox`, `--full` (ganze Seite), `--strict` (Exit-Code 1 bei Überlauf, axe-Verstößen oder Fokus-Stopps ohne sichtbaren Stil). Der Ausgabeordner `screenshots/` wird nicht committet.

## Lizenz

MIT, siehe [`LICENSE`](../LICENSE).
