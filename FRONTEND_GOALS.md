# Frontend Redesign Goals – EffSync

Issue #147, branch `147-frontend-redesign`. Analysis date: 2026-11-17 (commit `da7b1a2`, which has the merged backend refactor #144).

This file plans the visual redesign of the Vue frontend. [GOALS.md](GOALS.md) and [PROGRESS.md](PROGRESS.md) belong to the backend refactor (#144) and stay unchanged.

Status: **Phases 1 (analysis) and 2 (design images, approved 2026-11-17) done; Phase 3 (this plan) awaits approval.** Progress is logged in [FRONTEND_PROGRESS.md](FRONTEND_PROGRESS.md), created in milestone FE1.

## Summary

EffSync's frontend works and passes CI, but it looks and behaves like several apps:
- **Theming:** colors are hard-coded per component (1,990 hex values) and dark mode is a second layer of 788 overrides, although the thesis says all components are colored only through CSS variables (`06_…:68`).
- **Navigation:** the sidebar is emoji-only, and some areas are unreachable.
- **Phones:** the layout breaks at 375 px.
- **Tasks:** they are a long list whose "detail" is an edit form.
- **Usability:** points P1–P3 from the thesis's own usability test are still open.

The redesign replaces the visual layer while keeping every behavior, route, store and API call. It has four parts:
1. **Design system:** one token file (logo blue `#004aad`, Inter, Lucide icons, Bootstrap 5 themed through its variables), light and dark from the same tokens.
2. **App shell:** a Workspace-like shell with a labeled sidebar, a search bar at the top and a bottom bar on phones.
3. **Board and task detail:** a Trello-like board with five status columns and drag and drop, a task detail side panel (members, subtasks, submissions, comments) on its own route, and every other screen rebuilt in the same system.
4. **Usability points:** P1–P3 are built into the dashboard, the board and the task detail.
5. **Two languages:** the UI exists in German (default) and English; each user picks a language, which is saved on the server like the theme. Code-facing docs come in both languages (decisions L1–L4).

Seventeen milestones (FE1–FE17) get there:
- **FE1–FE2:** tooling and CI first.
- **FE3–FE5:** tokens and base components, German and English (decision L1), and the shell.
- **FE6–FE16:** screen by screen, most-used first.
- **FE17:** clean-up and final verification.

Every milestone is test-first and ends with screenshots at 375, 768 and 1440 px in both themes compared with the approved images. The backend, the API and the Prisma schema don't change, with one approved exception: a `language` setting next to the theme (decision L2).

## 1. Analysis

### 1.1 Current state (measured)

| Check | Command | Result |
|---|---|---|
| Unit and component tests | `cd frontend && npx vitest run` | 68 files, 528 tests, all pass |
| Lint | `npx eslint .` | 0 errors |
| Unused code | `npx knip` | clean |
| Build | `npx vite build` | passes (5.5 s) |
| Largest `.vue` files | `wc -l` | `DocumentView.vue` 796, `AdminView.vue` 732, `TaskForm.vue` 707 (limit 800) |
| Cypress | `cypress/e2e/` | 5 specs, **not run in CI** |
| Thesis alignment | [THESIS_ALIGNMENT.md](THESIS_ALIGNMENT.md) | 123 Implemented, 1 Partial (T71, Edge not checked), 5 Deferred |
| Hard-coded colors | `grep -rEo '#[0-9a-fA-F]{3,6}' src --include=*.vue --include=*.css` | 1,990 hex values |
| CSS variables | `grep -rEo 'var\(--' src …` | 15 uses |
| Dark-mode overrides | `grep -rE 'dark-mode' src …` | 788 selectors |
| `!important` | `grep -rE '!important' src …` | 493 |
| `.vue` files with emoji as icons | `grep -rPl '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]'` | 54 |
| Files with `@media` rules | `grep -rl '@media'` | 9 |

Screenshots of the current UI (seeded test database, admin `adminadmin`, 1440 px and 375 px, light and dark): `/tmp/claude-1000/-home-drazen-htl-diplom-arbeit/a15cc8a7-cd8e-461e-9dea-5ecd80c10e55/scratchpad/current/` (38 files, e.g. `dashboard-light-1440.png`, `tasks-dark-375.png`, `taskdetail-light-1440.png`). The scratchpad is temporary. Before the plan is committed, the ones referenced below get copied to `documents/redesign/before/`.

### 1.2 Screens and routes

All routes are in `frontend/src/router/index.js`. The app shell is `LayoutView.vue`: an icon-only sidebar on the left, and a top bar with the logo text, the search, the avatar menu (profile, settings, notifications, logout) and the dark-mode switch.

| Route | View | Purpose | Thesis basis |
|---|---|---|---|
| `/login` | `LoginView.vue` | Login with username or e-mail, Google, 2FA code step | FA-01, FA-04, FA-06, UC-01, UC-01b (`05_…:343-358`, `:664-693`); `07_…:14` |
| `/register` | `RegisterView.vue` | Registration | FA-01, UC-01 |
| `/forgot-password`, `/reset-password` | `ForgotPasswordView.vue`, `ResetPasswordView.vue` | Password reset by e-mail | FA-07 (`05_…:360`) |
| `/auth-callback` | `AuthCallbackView.vue` | Google sign-in callback (no UI of its own) | FA-04 |
| `/dashboard` | `DashboardView.vue` | KPIs, today's timetable, quick note, status chart, progress metrics, projects, top 5, trends | FA-30–35 (`05_…:440-456`), UC-03, UC-22; `06_…:70` |
| `/tasks` | `TaskView.vue` | Task list with filters; task form as a modal (create, edit, members, rule, grade remarks, comments) | FA-20–25 (`05_…:408-424`), UC-04, UC-10–12, UC-21; `07_…:161-225`; `03_…:139` |
| `/calendar` | `CalendarView.vue` | Year, month, week and day views; lessons; drag and drop of deadlines | FA-50, FA-51 (`05_…:504-509`), UC-05; `03_…:151`, `:202-203`; `07_…:58-60` |
| `/chat` | `ChatView.vue` | Room list, direct and group chats | FA-40, FA-41 (`05_…:473-477`), UC-06; `07_…:242-303` |
| `/documents` | `DocumentView.vue` | Upload, submissions, grading | UC-13, UC-23 (`05_…:608`, `:614`); `03_…:194` |
| `/grades` | `GradesView.vue` | A student's grades | UC-13 "Note einsehen" |
| `/notes` | `NoteView.vue` | Notes CRUD | `07_…:227-237` |
| `/templates` | `TemplateView.vue` | Task templates | `07_…:221-225` |
| `/schedules` | `SchedulesView.vue` | Timetable | `05_…:60` (Stundenpläne) |
| `/classes`, `/classes/:id` | `ClassListView.vue`, `ClassDetail.vue` | Classes and members (teacher, admin) | UC-20; `05_…:60` |
| `/departments`, `/subjects`, `/rooms` | `DepartmentView.vue`, `SubjectView.vue`, `RoomView.vue` | School catalog (admin) | `05_…:60` |
| `/admin/users` | `AdminView.vue` | Accounts, roles, time-limited permissions, system configuration | UC-30, UC-31, UC-40 (`05_…:617-622`); `07_…:35` |
| `/admin/audit-log` | `AuditLogView.vue` | Activity log of all tasks | UC-32 (`05_…:619`) |
| `/permissions` | `PermissionsDetailView.vue` | The user's own roles and permissions | `06_…:201` |
| `/profile/:id` | `UserProfileView.vue` | Profile, avatar, password, 2FA, notifications, e-mail preferences | FA-05, FA-06, FA-43, FA-44, UC-02, UC-08 |
| `/settings` | `SettingsView.vue` | General (theme) and calendar settings | NFA-12; `06_…:68` |
| `/:pathMatch(.*)*` | `NotFoundView.vue` | 404 | – |

There is **no task detail route**. A task opens as the edit modal of `TaskForm.vue` (members `:111`, grade remarks `:141`, comments `:142`). Submissions are not shown there; they are only on `/documents`.

### 1.3 UI-relevant thesis claims

References are `file:line` in `thesis/content/`. T-IDs refer to [THESIS_ALIGNMENT.md](THESIS_ALIGNMENT.md). Each one must still hold after the redesign.

**Look and behavior that the thesis describes explicitly**

| What | Thesis | Audit |
|---|---|---|
| Dark and light mode | `05_…:566-567` (NFA-12), `06_…:66` | T67 |
| The toggle is in the **top right** of the UI | `06_…:68` | – (not a separate claim) |
| The theme is saved per user and restored at the next login | `06_…:68` | T68 |
| Theming via **global CSS variables**; "sämtliche Komponenten [werden] ausschließlich über diese CSS-Variablen eingefärbt" | `06_…:68` | **not in the audit**, see 1.5 W1 and question Q2 |
| Dashboard: KPIs for open tasks, classes/departments, shared documents, own notes; status pie chart; progress metrics (completion rate, average progress, overdue, total) | `06_…:70`, figure `dashboard_darkmode.png` | T83 |
| Status distribution as a donut chart | `05_…:446-447` (FA-32) | T38 |
| Weekly and monthly trends as a line chart | `05_…:449-450` (FA-33) | T37 |
| One progress bar per project (top-level task) | `05_…:452-453` (FA-34) | T39, T41 |
| Top 5 members by completed tasks | `05_…:455-456` (FA-35) | T40 |
| The admin area is reached through a **gear icon in the left sidebar** | `07_…:35`, figure `admin_rollen_permissions.png` | T76 |
| Admin: roles and time-limited direct permissions per user | `07_…:35` | T76 |
| Deleting a task requires typing its exact title; the delete button unlocks only then | `07_…:216`, figure `task_delete_dilog.png` | T109 |
| A task can't be `COMPLETED` below 100 % progress; the UI blocks the checkbox | `07_…:218` | T100 |
| Filtering on the client (`useTaskFilters`) by status, priority, due date and free text, plus sorting | `05_…:420-421` (FA-24), `07_…:203` | T57 |
| Four priority levels: niedrig, mittel, hoch, dringend | `07_…:203` | T58 |
| Priority traffic-light colors | `03_…:139`, `:190` | T20 |
| "Taskliste mit Filter- und Sortierfunktion" | `03_…:139`, `:190` | – (see question Q7) |
| `RuleBuilder` combines subtasks with UND/ODER/XOR/NICHT | `07_…:163` | T105 |
| Templates prefill the task form | `07_…:225` | T110 |
| Task form: title, description, status, priority, deadline (time required), optional members | `05_…:646-655` (UC-10) | T72 |
| Tags on tasks | `05_…:423-424` (FA-25) | T59 |
| Calendar: day, week, month **and year** views | `05_…:507-508` (FA-51), `03_…:151`, `:202` | T12, T60 |
| Chat: private 1:1 and group rooms; a group can be linked to a task | `07_…:256-258` | T112, T29 |
| Global search over tasks, projects and users, grouped by category | `05_…:510-514` (FA-52, FA-53) | T42, T43 |
| In-app notifications, mark as read | `05_…:479-484` (FA-42, FA-43) | T44, T45 |
| Upload limit 25 MB | `03_…:194` | T08 |
| Responsive, usable on mobile devices | `05_…:563-565` (NFA-11) | T66 |
| Frontend fully loaded within 3 s | `05_…:539-540` (NFA-02) | T61 |
| Chrome, Firefox and Edge | `05_…:573-575` (NFA-15) | T71 (Partial: Edge) |

**Architecture**

| What | Thesis | Audit |
|---|---|---|
| Views and components only render and make no network requests | `06_…:51` | T79 |
| Data goes through `/stores` and the `/api` layer | `06_…:51` | T80 |
| Pinia as the single source of truth; global stores in `/stores`, entity stores in `/stores/entities` | `06_…:56-58` | T81 |
| Folder structure `api/`, `components/` (by feature), `composables/`, `config/`, `stores/`, `views/` | `06_…:23-48` | – |
| `json-server` mock DB | `06_…:61` | T82 |

**Usability test and planned fixes** (`08_…:184-283`)

- Teacher session: finding where to create a task took 51 s; the tester followed "offene Aufgaben" instead of the action (`08_…:214`). Suggested: a task icon on the menu item.
- The deadline dependency isn't visible enough when creating a task (`08_…:214`).
- Chat: message bubbles and the contact list have **too much white space** and are harder to scan (`08_…:214`).
- Student session: deadline and status on the task card are too small to read (`08_…:257`).
- Most useful improvement: "Neue Aufgabe" as a quick action on the dashboard (`08_…:236`).
- **P1** quick access to "Neue Aufgabe" and chat from the dashboard; **P2** larger, more strongly colored deadline and status on the task card; **P3** a hint in the task form that shows the time left until the deadline (`08_…:262-266`, planned fixes `:279-283`). The audit lists them as future work F8–F10.
- Note: P1–P3 are in chapter 8, not in `10_Ausblicke.tex`. Chapter 10 has no usability items.

**Future work that touches the frontend design**

- `10_…:26`: a native app via Capacitor, chosen "weil es kein eigenes UI-Vorgabesystem mitbringt … Dadurch bleibt das vorhandene, bereits im Usability-Test geprüfte Frontend-Design unverändert." See question Q1.
- `10_…:19`: a central admin dashboard (F3). Not in scope unless you decide otherwise.

### 1.4 Rules the current code enforces (the redesign keeps them)

| Rule | Where it's enforced | Today |
|---|---|---|
| Views and components talk to the API only through stores | `frontend/eslint.config.js:16-38`: `no-restricted-imports` for `@/api`, `@/api/*`, `**/api/*` and `axios`; `no-restricted-globals` and `no-restricted-properties` for `fetch` in `src/views/**` and `src/components/**` | 0 errors |
| One HTTP client | `frontend/src/api/httpClient.js` is the only axios instance (GOALS.md Definition of done) | holds |
| No `.vue` file over 800 lines (including style) | GOALS.md Definition of done; **checked by hand, not in CI** | max 796 |
| Lint, `knip`, coverage thresholds and the build pass in CI | `.github/workflows/ci.yml` job `frontend-tests`; thresholds in `frontend/vite.config.js:34-39` (90 % for `authStore.js`, `taskStore.js`, `httpClient.js`; 75 % for `router/guards.js`) | all pass |
| Dark mode saved per user on the server | `settingsStore.js` with `GET/PATCH /users/me/settings` (T68, M25) | holds |
| Chrome, Firefox and Edge | NFA-15; checked with Playwright in Chromium and Firefox at 375, 768 and 1440 px (PROGRESS.md M30) | Edge open (T71) |
| UI language German | GOALS.md constraint | mostly; English leftovers, see W8 |
| Mechanism names from the thesis | GOALS.md constraint: `RuleBuilder`, `useTaskFilters` | hold |
| The backend, API and Prisma schema don't change | this redesign's ground rule 5 | – |

### 1.5 Weaknesses of the current UI (evidence)

- **W1 Theming is not done with CSS variables, unlike the thesis says.** `06_…:68` says all components are colored only through global CSS variables. The code has 1,990 hex colors, 15 `var(--…)` uses, 788 `dark-mode` selectors and 493 `!important` (1.1). Example: `LayoutView.vue:228-240` overrides the header colors for `body.dark-mode` with `!important`. Each new component has to repeat its colors for dark mode. The audit has no claim for this sentence (question Q2).
- **W2 The sidebar is icon-only, with emoji icons.** `LayoutView.vue:111-124`: 🏠 🗓️ 📂 🏢 📋 📄 📝 💬 🎓 ⚙️ 🧾, labeled only by a `title` tooltip. Emoji look different on every OS and in every browser. The usability test needed 51 s to find task creation and asked for a clear task icon (`08_…:214`).
- **W3 Areas you can't reach from the navigation.** Departments, subjects and rooms are only linked from dashboard KPI cards (`DashboardView.vue:96-116`); the timetable only from the "Heutiger Stundenplan" card (`:190`); `/permissions` from nowhere.
- **W4 No usable mobile layout.** At 375 px the 80 px sidebar takes 21 % of the width, the search box shrinks to a sliver, "EffSync" collides with the avatar, and the task title wraps over four lines (`current/tasks-dark-375.png`). Only 9 files have `@media` rules.
- **W5 No task board and no task detail.** Tasks are a long list of full-width rows (`current/tasks-light-1440.png`). Opening a task opens an edit form in a modal (`current/taskdetail-light-1440.png`); members, grade remarks and comments sit at its bottom (`TaskForm.vue:111-142`). Submissions for the task are only on `/documents`.
- **W6 Status and deadline are too small (P2 is still open).** Status, priority, date and progress badges are 0.7–0.75 rem (`TaskCard.vue:332`, `:343`, `:358`, `:371`, `:377`). Every card shows four emoji action buttons (📝 💬 ✏️ 🗑️), which compete with the content.
- **W7 P1 and P3 are still open.** The dashboard has no "Neue Aufgabe" or chat quick action (`grep "Neue Aufgabe" DashboardView.vue`: no hit). `TaskForm.vue` has no remaining-time hint.
- **W8 Inconsistent copy.** The search placeholder is English ("Search...", `LayoutView.vue:130`). The task page is titled "Taskliste" with the subtitle "Schüler-Submitals überprüfen und bewerten", which also shows for admins (`current/tasks-light-1440.png`). Statuses mix "To Do", "In Arbeit" and "Fertig" on the card with "Offen", "In Bearbeitung" and "Abgeschlossen" in the chart.
- **W9 The visual system is inconsistent.** Global font `'Segoe UI', Tahoma, …` (`style.css:6`), so it renders differently on Linux and macOS. Card radii, shadows and button styles differ per view (the blue "Zum Stundenplan" and the green "Speichern in Notizen" buttons next to each other in `current/dashboard-light-1440.png`). Content is centered in a narrow column with a lot of empty space at 1440 px. The EffSync logo (`logos/EffSync.svg`, blue `#004aad` and gray `#737373`) isn't used anywhere in the app; the header shows plain text.
- **W10 Chat wastes space.** Per the usability test (`08_…:214`), and visible in `current/chat-dark-1440.png`: a 280 px room list with a large trash icon on every row, and an empty right pane.
- **W11 Cypress isn't in CI.** The 5 specs depend on today's markup and will break silently when it changes.
- **W12 The 800-line rule is only checked by hand.** Three files are within 100 lines of it.

### 1.6 Conflicts and gaps found

These are for you to decide (ground rule 1). They are repeated as Q1 and Q2 under Open questions.

1. **`10_…:26` says the usability-tested frontend design stays unchanged**, in the context of a later Capacitor app. The thesis figures `dashboard_darkmode.png`, `admin_rollen_permissions.png` and `task_delete_dilog.png` show today's UI and will no longer match. The thesis is read-only, so the redesign can only make the figures out of date, not update them.
2. **`06_…:68` (all colors through CSS variables)** is a thesis claim that the audit doesn't list and the code doesn't meet (W1). The redesign would meet it naturally.

### 1.7 Open questions (Phase 1)

Q1–Q16 were asked on 2026-11-17 and are all answered; see the Decisions log.

## 2. Target design (approved 2026-11-17)

**Figma file:** https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD (free Starter plan; frames were pushed with `generate_figma_design`, which doesn't count against the read limit; 0 read calls used).

| Frame | Light | Dark |
|---|---|---|
| Design system | [2-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=2-2) | screenshot only |
| Login, 1440 | [9-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=9-2) | [8-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=8-2) |
| Dashboard, 1440 | [1-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=1-2) | [4-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=4-2) |
| Task board, 1440 | [3-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=3-2) | [5-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=5-2) |
| Task detail (side panel), 1440 | [6-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=6-2) | [7-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=7-2) |
| Calendar, 1440 | [10-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=10-2) | [13-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=13-2) |
| Chat, 1440 | [12-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=12-2) | [11-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=11-2) |
| Dashboard, 375 | [14-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=14-2) | [16-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=16-2) |
| Task board, 375 (revised: columns stacked, rows wrap) | [22-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=22-2) | [23-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=23-2) |

Superseded phone-board frames, kept in the file only as history: 17-2 and 15-2 (columns side by side, swiping), 18-2 and 19-2 (stacked, but the filter and chip rows ran past the edge). Decisions R1 and R2.

**Approved screenshots** (headless Chromium, 24 files): [`documents/redesign/approved/`](documents/redesign/approved/), named `<screen>-<theme>-<width>.png`. The phone board also has `board-*-375-scrolled.png`, and the task detail, calendar and chat have light 375 px shots. **Before** screenshots of the current UI: [`documents/redesign/before/`](documents/redesign/before/). **Mockup source** (static HTML, the reference for every token and measurement): [`documents/redesign/mockups/`](documents/redesign/mockups/). `tokens.css` there is the source of `frontend/src/styles/tokens.css`. The pages load Inter and Lucide from `frontend/node_modules`, available once FE3 has installed them.

**What the images show**
- **Shell:** the logo, the search ("Aufgaben, Projekte und Personen suchen") and, on the right, the theme toggle (`06_…:68`), notifications and the avatar sit on a light canvas. The left sidebar has "Neue Aufgabe" and labeled Lucide icons, in the groups main, Schule and (for admins) Verwaltung, where the gear leads to roles and rights (T76). The content sits on one large white sheet. On phones there's a bottom bar with Übersicht, Aufgaben, Kalender, Chat and Mehr, plus a floating "+" button (Q12).
- **Dashboard (teacher):** a greeting, then the quick actions "Neue Aufgabe" and "Chat öffnen" (P1). Below:
  - the KPIs from `06_…:70` (open tasks, classes, shared documents, notes)
  - "Demnächst fällig" and "Aktive Projekte" with one bar per project (FA-34)
  - "Trends", weekly or monthly, as a line chart (FA-33)
  - "Heute" with today's lessons
  - the status donut with completion rate, average progress, overdue and total (FA-32, T83)
  - the top 5 members (FA-35) and a quick note
- **Board:** five columns, one per status (on phones stacked vertically, decision R1). Filters for "Meine Aufgaben", priority, due date and tags, plus sorting (FA-24). A switch between board and list (Q7). The cards (P2) show:
  - the priority as a flag in its traffic-light color (T20)
  - the title, and the due date in bold
  - a colored urgency chip ("morgen fällig", "in 3 Tagen", "Überfällig seit 4 Tagen")
  - subtask progress, tags, comment and file counts, and members
  - a lock for private tasks
- **Task detail:** a side panel at `/tasks/:id` (Q10). It holds:
  - the deadline box "Noch 1 Tag, 9 Std." (P3)
  - status, priority, progress, creator and tags
  - the description and subtasks, with the auto-complete rule (`RuleBuilder`, T105)
  - members with R/W/X rights
  - submissions with grade or "Bewerten" (Q11), and comments with @mentions (T09)
  - in the header: "Chat zur Aufgabe" and a menu with Bearbeiten, Als Vorlage speichern and Löschen (the type-the-title dialog stays, T109)
- **Calendar:** a month view with Tag, Woche, Monat and Jahr (FA-51, T12), deadlines colored by priority and status, and lessons that can be shown. On phones: day dots and the selected day's agenda below.
- **Chat:** compact room list with groups and direct chats, plus the conversation with a "Zur Aufgabe" link (T29). Tighter spacing than today, per the usability finding (`08_…:214`).
- **Login:** username or e-mail, password, "Passwort vergessen?", Google sign-in, "Registrieren", and the theme toggle.

**Design tokens** (from `mock/tokens.css`)
- **Color:**
  - Primary `#004aad` (dark mode `#2b6fd8` for buttons, `#7aa9f2` for text).
  - Canvas `#f3f5f9` / `#0e1117`; sheet `#ffffff` / `#161a22`.
  - Text `#1b1f26` / `#e7eaf0`; muted text `#646a73` / `#9198a3`; input border `#8b9099` / `#6d7584`.
  - One text/background pair per status (Offen, In Arbeit, In Prüfung, Pausiert, Erledigt, Überfällig, Bald fällig), four priority colors, and danger.
- **Type:** Inter variable; sizes 12, 13, 14 (body), 16, 18, 22 and 28 px; weights 400, 500, 600 and 650.
- **Space:** 4 px grid (4, 8, 12, 16, 20, 24, 32, 40, 48).
- **Radius:** sheet 20, card 12, control 10, chip 6, avatar round.
- **Shadows:** 3 levels, tinted with the canvas hue in light mode and black in dark mode.
- **Motion:** 120 to 200 ms with ease-out; off when `prefers-reduced-motion` is set.

**Checks run on the mockups**
- **axe-core 4 (WCAG 2.0/2.1 A and AA):** 7 pages × 2 themes × 2 widths. 0 violations after one fix round. The fixes: names for icon-only buttons on phones, tab roles in the calendar, underlined links inside text, and the wordmark size.
- **Contrast** (computed): every text pair is at least 4.5:1, input borders at least 3:1, and white on the dark primary button 4.81:1.
- **Impeccable detector:**
  - Fixed: 10 px avatar initials (now 11 px).
  - Kept: Inter flagged as overused (pinned by Q5); "dark glow" (a false positive from the light-theme shadow tint, since dark mode uses black shadows); chat panes flush to the sheet (intended).
- **German copy:** informal "du". One term per concept (statuses as in the table above, "Erledigt" as in `07_…:218`). Rights stay R/W/X with German tooltips, as in `TaskMemberFlags.vue` today. No English UI strings.

**Questions about the images** (all accepted as shown, decision A1)
- I1 Status labels: Offen, In Arbeit, In Prüfung, Pausiert, Erledigt (today the app mixes "To Do", "In Bearbeitung", "In Review", "In Wartestellung", "Fertig" and "Abgeschlossen").
- I2 The Dashboard nav label is "Übersicht", while the thesis says "Dashboard".
- I3 The Google button shows no Google logo, as your brief asks. Google's own branding rules for "Sign in with Google" require their "G" logo.
- I4 "Neue Aufgabe" appears twice on the dashboard: as the global button in the sidebar and as the P1 quick action.
- I5 The logo blue `#004aad` is dark on the dark canvas (decorative, it has alt text). Keep the logo unchanged, or add a lighter variant for dark mode? A lighter variant would change a brand asset.
- I6 The images show the teacher view. Student and admin screens use the same system (e.g. "Noten" in the sidebar for students, and the Verwaltung group for admins, as on the design-system frame).

## 3. Definition of done

The redesign is done when all of the following hold:

- [x] **CI is green** (`.github/workflows/ci.yml`, job `frontend-tests` plus the new `frontend-e2e`): `npm run lint` (0 errors), `npm run knip` (clean), `npm run check:size`, `npm run check:colors` (empty baseline), `npm run test:coverage` (thresholds in `vite.config.js` unchanged or higher), `npm run build`, and all Cypress specs.
- [x] **Every claim in [THESIS_ALIGNMENT.md](THESIS_ALIGNMENT.md) has at least its status before the redesign.**
  - The 123 Implemented claims are still Implemented, each with a test or a documented check. Code references that moved are updated.
  - **T131** (`06_…:68`, colors only through CSS variables) is Implemented.
  - T71 (Edge) stays Partial unless checked on Windows (open question O1).
  - The Deferred claims are unchanged.
- [x] **Every screen with an approved frame matches it** in light and dark mode at 375, 768 and 1440 px, using the checklist of its milestone. Every other screen passes the design-system checklist (section 5, check C4). Each comparison is recorded in FRONTEND_PROGRESS.md with the screenshot file names.
- [x] **Nothing extends past the screen edge** on any route at 320, 375, 768 and 1440 px in either theme (decision R2): the screenshot script reports `scrollWidth == clientWidth` and 0 overflowing elements.
- [x] **Accessibility:**
  - axe-core (WCAG 2.0/2.1 A and AA) reports 0 violations on every route in both themes at 375 and 1440 px.
  - The final `design:accessibility-review` lists no critical or major finding.
  - Every drag-and-drop action has a keyboard alternative.
- [x] **Usability points P1–P3** (`08_…:262-283`, future-work items F8–F10) are implemented, each pinned by a test, and marked done in THESIS_ALIGNMENT.md.
- [x] **The styling rules hold:**
  - no color literal outside `src/styles/tokens.css`
  - no `dark-mode` selector or class anywhere in `src/`
  - no emoji in `.vue` templates
  - no UI text outside the message files
- [x] **The architecture rules from 1.4 still hold:**
  - the ESLint `no-restricted-imports` rule for views and components is unchanged
  - exactly one axios instance
  - no `.vue` file over 800 lines (`check:size` in CI)
  - the theme is saved per user on the server (`settingsStore.spec.js`)
- [x] **Browsers:** the screenshot script passes in Chromium and Firefox (NFA-15). Edge is decided by O1.
- [x] **Backend untouched except the approved decisions:** `git diff main --stat -- backend/` shows only the changes approved in the Decisions log, each with its tests: L2 (`user_settings.language`, FE4), K2 (`GET /lesson-slots/mine`, FE7), K3 (comment and file counts, FE8), K10 (last message per room, FE12), K12 (chat attachments as documents, room members may read them, FE12), K13/K17 (`PATCH /users/me`, names only, FE16) and K15 (calendar settings in `user_settings`, FE16).
- [x] **Two languages complete:**
  - every UI text comes from `src/locales/de.json` and `src/locales/en.json`
  - `npm run check:i18n` passes (same keys in both files, no unused keys, no raw text in templates, empty baseline)
  - the language is saved per user on the server and restored after login (`settingsStore.spec.js`, `test/user-settings.e2e-spec.ts`)
  - the screenshot script passes in both languages
  - `frontend/README.md` has a German twin `frontend/README.de.md`
- [x] READMEs (`README.md`, `README.de.md`, `frontend/README.md`, `frontend/README.de.md`) show the new screenshots from `documents/redesign/after/` and describe the style layer and the two languages.

## 4. Constraints

**Ground rules** (from the task brief):
1. **The thesis in `thesis/` is the only source of truth and is read-only.** Where code, docs or wishes contradict it, the question goes to you; nothing is resolved silently.
2. **Always ask, never assume.** Anything unclear or with more than one reasonable answer is asked with the question tool and recorded in the Decisions log.
3. **Never push.** Commit locally only; no PRs, no `git push`.
4. **Commit like a human.**
   - Message format `#147: <type>: <description>`, types feat, fix, refactor, test, docs, style, chore.
   - Optionally a few short bullet lines.
   - **No `Co-Authored-By` or `Claude-Session` trailers.**
   - One commit per finished milestone, plus small fix commits after a review.
5. **The redesign is visual.** The API, the backend and the Prisma schema stay unchanged. A design that needs a backend change goes to you first. The only approved exception is the per-user `language` setting (decision L2, FE4).
6. **Inspired by Google Workspace and Trello, not a copy.** No Google or Trello logos, names, icons or exact brand colors. EffSync keeps its own name and logo (`logos/`).
7. **Languages (decisions L1–L4, changing the original "UI stays German"):**
   - The UI exists in German and English. German is the default; texts that come from the backend (e-mails, notification texts, server messages) stay German.
   - Code, comments and identifiers stay English (decision B2 of #144).
   - Code-facing docs (READMEs) exist in English and German.

**Enforced rules that stay** (see 1.4):
- Views and components get data only through stores, enforced by ESLint `no-restricted-imports` and `no-restricted-globals` in `src/views` and `src/components`.
- One HTTP client (`src/api/httpClient.js`).
- No `.vue` file over 800 lines.
- Lint, `knip`, the coverage thresholds and the build pass in CI.
- The theme is saved per user on the server (`/users/me/settings`).
- Chrome, Firefox and Edge are supported.

**Behavior the thesis describes, kept exactly:**
- the dark-mode toggle in the top right (`06_…:68`)
- the gear icon for roles and rights in the left sidebar (`07_…:35`, T76)
- type the exact title to delete a task (`07_…:216`, T109)
- no COMPLETED below 100 % progress (`07_…:218`, T100)
- client-side filtering and sorting through `useTaskFilters` (T57)
- four priorities (T58)
- the priority traffic light (T20)
- the dashboard KPIs, donut, trends, project bars and top 5 (T37–T41, T83)
- calendar day, week, month and year views (T12, T60)
- search grouped by category (T43)

**Names the thesis uses stay:** `RuleBuilder`, `useTaskFilters`, the folder structure `api/`, `components/`, `composables/`, `config/`, `stores/` and `stores/entities/`, `views/` (`06_…:23-48`), and the npm scripts `test`, `test:coverage`, `test:e2e`.

**Routes:** every existing path keeps working (bookmarks, links in e-mails). The only new route is `/tasks/:id` (decision Q10). The old `/tasks?task=<id>` redirects to it.

**Dependencies:** Vue 3, Pinia, Vue Router, Bootstrap 5, Chart.js, Socket.io and axios stay. New ones only as decided:
- `@lucide/vue` (Q4, Q18)
- `@fontsource-variable/inter` (Q5)
- `vue-i18n` (L1), and for development `@intlify/eslint-plugin-vue-i18n` (the raw-text and missing-key lint rules)
- dev only: `@playwright/test` (Q14) and `@axe-core/playwright` for the accessibility part of the screenshot script

Anything else goes to you first.

**Unrelated files stay untouched:** GOALS.md and PROGRESS.md (#144) and `thesis/`. The tables in THESIS_ALIGNMENT.md only change as listed in the milestones: T131, F8–F10, and moved code references.

## 5. Milestones

### Standard checks

Every screen milestone (FE5–FE16) ends with these checks, referenced as C1–C10 in its "Done when". The numbers go into FRONTEND_PROGRESS.md.

- **C1 Build and quality:**
  - `npm run lint`: 0 errors.
  - `npm run knip`: no findings.
  - `npm run build`: passes.
  - `npm run test:coverage`: all tests pass and the thresholds hold.
- **C2 Size:** `npm run check:size` passes. No `.vue` file over 800 lines; the milestone lists stricter targets where a file is split.
- **C3 Colors:**
  - `npm run check:colors` passes.
  - Every file the milestone touched is off the baseline (0 color literals).
  - FRONTEND_PROGRESS records the baseline count before and after.
- **C4 Screenshots:**
  - Command: `npm run screenshots -- --routes <routes>`, against the backend on the seeded test database (`frontend/README.md`, added in FE1).
  - It captures 375, 768 and 1440 px in light and dark into `frontend/screenshots/FE<n>/`, which is gitignored.
  - Each screenshot is compared with the milestone's checklist. For screens without an approved frame, the design-system checklist applies:
    - only token colors
    - Inter
    - Lucide icons at stroke 1.75
    - radii 20, 12, 10, 6
    - 4 px spacing grid
    - labels above inputs
    - primary action top right on desktop and full width or as the floating button on phones
    - empty, loading and error states present
  - The result (pass, or each deviation and its fix) goes into FRONTEND_PROGRESS with the file names.
- **C5 Edges:** the same script reports `scrollWidth == clientWidth` and 0 elements past the right edge at 320, 375, 768 and 1440 px for each route (R2).
- **C6 axe:** the script runs `@axe-core/playwright` (WCAG 2.0/2.1 A and AA). 0 violations per route in both themes at 375 and 1440 px.
- **C7 Keyboard:**
  - Every new interactive element is reachable with Tab and shows the focus ring.
  - Custom widgets (segmented control, menu, dialog, drag and drop, sheet) have component tests for their keys: arrows, Enter or Space, Esc, and focus return.
  - The script's Tab walk records the focus order of each route in its report.
- **C8 Cypress:** every spec touching the milestone's screens passes, locally and in the `frontend-e2e` job.
- **C9 Thesis:**
  - Every claim named under "Why" is still Implemented and pinned by a named test.
  - Code references in THESIS_ALIGNMENT.md that point into moved or split files are updated in the same commit.
- **C10 Copy and languages:**
  - No emoji in the touched `.vue` files: `grep -P '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]'` returns nothing.
  - Every text of the touched files is in `de.json` and `en.json`; the files are off the i18n baseline and `npm run check:i18n` passes.
  - The status and priority labels come from `src/config/taskStatus.js` through the message files (decision I1 for German).
  - C4 runs once in German and once in English (`--lang en`); English texts must not overflow either (C5 in both languages).

**Checklist items** in each milestone name regions of the approved frame. "Matches" means each item is present, in the same place, with the token colors of that theme. Real data may differ from the mockup's demo data.

### Foundation

- [x] **FE1: Tooling, checks and baselines**
  - Why: Q14 (screenshot script in the repo), Q16 (size check in CI), Q2 (color check, claim T131), Q17 (progress log), W12.
  - Steps:
    1. `frontend/scripts/check-size.mjs` and the npm script `check:size`: fails when a `.vue` file in `src/` has more than 800 lines and lists the offenders. Add it to the `frontend-tests` CI job.
    2. `frontend/scripts/check-colors.mjs`, the npm script `check:colors` and `frontend/scripts/check-colors.baseline.json`:
       - It finds color literals (hex, `rgb(`/`rgba(`, `hsl(`/`hsla(`, CSS named colors in color properties) in `src/**/*.{vue,css,js}`.
       - It exempts `src/styles/tokens.css`.
       - It fails on a literal in a file that isn't on the baseline, and on a baseline entry that no longer has literals, so the baseline can only shrink.
       - The baseline starts as today's list of files with literals. Add it to CI.
    3. Add the dev dependencies `@playwright/test` and `@axe-core/playwright`, plus `frontend/scripts/screenshots.mjs` and the npm script `screenshots`:
       - It logs in as the seed users per role (`adminadmin` superuser, `alehrerin` teacher, `ffuchs` student).
       - It visits a route list, sets the theme through `/users/me/settings`, and captures 320, 375, 768 and 1440 px.
       - It writes PNGs plus `report.json` (overflow, axe violations, focus order).
       - `--browser firefox` runs the same in Firefox.
       - `frontend/screenshots/` is gitignored.
       - A section in `frontend/README.md` explains the run against the disposable test database (`backend/docker-compose.test.yml`, `prisma migrate deploy`, `prisma db seed`, backend with `.env.test`).
    4. Add the row **T131** (`06_…:68`, "all components are colored only through global CSS variables") to THESIS_ALIGNMENT.md with status Partial, evidence (the measured counts) and decision Q2. Update the status summary (Partial 2).
    5. Create FRONTEND_PROGRESS.md with the same header as PROGRESS.md, and a first entry with the baseline numbers.
  - Done when:
    - `scripts/check-size.spec.js` and `scripts/check-colors.spec.js` (Vitest, temporary fixture folders) pass. They cover a file over the limit, a new literal, a stale baseline entry, the exempt token file and a named color in a property.
    - Both checks pass in CI.
    - `npm run screenshots -- --routes /login,/dashboard` produces 4 widths × 2 themes per route and a `report.json` whose numbers for today's UI are recorded as the "before" values.
    - The `knip` config knows the scripts as entries; knip, lint and build pass.
  - Risk: low.

- [x] **FE2: Cypress in CI**
  - Why: Q15, W11; the specs must protect every later milestone.
  - Steps:
    1. A new CI job `frontend-e2e`: a PostgreSQL 17 service as in `backend-e2e`, the backend with migrations and the seed, the Vite dev server, then `npx cypress run`. Wait for both servers with a health check.
    2. Fix the specs that don't run against today's backend:
       - `cypress/support/commands.js` `cleanUpTask` calls `http://localhost:3000/tasks/:id` without `/api` and without a token.
       - Add `cy.login(role)`, which gets a token through `POST /api/auth/login`.
       - Use it in `create-task.cy.js` and `notifications.cy.js`.
  - Done when: the job is green in CI with all 5 specs, twice in a row (flakiness check), and its runtime is recorded in FRONTEND_PROGRESS.
  - Risk: medium. CI service setup; the specs may reveal behavior that differs from what they expect. A difference that is a real bug goes to you as a question, not into a silent fix.

- [x] **FE3: Design tokens, theme switch and base components**
  - Why: approved design-system frame [2-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=2-2); T67, T68, T131 (`06_…:68`); decisions Q3–Q6, I1.
  - Steps:
    1. `src/styles/tokens.css` from `documents/redesign/mockups/tokens.css` (light, and dark under `[data-theme="dark"]`).
    2. `src/styles/base.css`: reset, typography scale, focus ring, `::selection`, scrollbars, `prefers-reduced-motion`.
    3. `src/styles/bootstrap-theme.css`: maps `--bs-body-bg`, `--bs-body-color`, `--bs-primary` and `--bs-primary-rgb`, `--bs-border-color`, `--bs-link-color`, form-control, dropdown and modal variables to the tokens.
    4. `main.js` imports them after Bootstrap. Add `@fontsource-variable/inter` and `@lucide/vue`.
    5. `settingsStore` sets `data-theme` on `<html>`, still loaded from and saved to `/users/me/settings`. During the migration it also keeps the `dark-mode` body class, which FE17 removes.
    6. `src/config/taskStatus.js`: labels, token names and icons per status and priority (Offen, In Arbeit, In Prüfung, Pausiert, Erledigt; Niedrig, Mittel, Hoch, Dringend). `src/utils/dueLabel.js`: "morgen fällig", "in 3 Tagen", "heute fällig", "Überfällig seit 4 Tagen", "Kein Termin". `src/utils/remaining.js`: "Noch 1 Tag, 9 Std.".
    7. Base components in `src/components/ui/`:
       - `UiButton` (primary, secondary, tonal, ghost, danger; sm; loading; icon)
       - `UiIconButton` (requires `label`)
       - `UiField` (label, help, error, wires the ids)
       - `UiInput`, `UiSelect`, `UiTextarea`
       - `UiSegmented` (tablist, arrow keys)
       - `UiFilterChip` (`aria-pressed`)
       - `StatusChip`, `PriorityFlag`, `DueChip`
       - `UiProgress` (`role="progressbar"`)
       - `UiToggle` (`role="switch"`)
       - `UiPanel`
       - `UiDialog` (focus trap, Esc, focus return, `aria-labelledby`)
       - `UiMenu` (button plus menu, arrow keys)
       - `UserAvatar` is restyled, not duplicated.
    8. A development-only route `/ui-katalog` (registered only when `import.meta.env.DEV`) renders every base component in every state, for screenshots of the design-system frame.
  - Done when:
    - One spec per component listed in step 7 (`src/components/ui/*.spec.js`) covers variants, ARIA attributes, keyboard and emitted events.
    - `dueLabel.spec.js` and `remaining.spec.js` cover no deadline, today, tomorrow, n days, overdue n days, and the German singular and plural.
    - `settingsStore.spec.js` covers `data-theme` being set on load and on toggle, and restored after login from `/users/me/settings`.
    - `npm run build` doesn't contain the `/ui-katalog` code (grep in `dist/`).
    - C1–C3, C6, C7 and C10 pass.
    - C4 on `/ui-katalog` against frame 2-2: color swatches, status chips and priority flags, type scale, buttons including focus and disabled, inputs including the error state, segmented control, filter chips, toggle and task card all present in both themes.
  - Risk: medium. The Bootstrap variable mapping changes colors on old screens at once. Old screens with hard-coded colors are mostly unaffected; any visible break gets listed in FRONTEND_PROGRESS and fixed in this milestone.

- [x] **FE4: German and English (vue-i18n), language saved per user**
  - Why: decisions L1–L4. The thesis says nothing about the UI language. This is a decision of yours, not a thesis claim, and no claim may get worse.
  - Steps:
    1. **Backend (approved exception, L2)** in the `identity-access` context, tests first:
       - `user_settings` gets `language VarChar(5) @default("de")`, with a migration
       - `domain/user-settings.ts` gets the languages `de` and `en`
       - update the port `application/ports/user-settings.repository.ts`, `infrastructure/persistence/prisma-user-settings.repository.ts`, `application/user-settings.service.ts`, `presentation/dto/update-user-settings.dto.ts` (optional `language`, validated with `@IsIn(['de', 'en'])`) and the Swagger texts in `presentation/users.controller.ts`
       - `GET /users/me/settings` returns `{ theme, language }`; `PATCH` accepts either field
       - no other route or table changes
    2. Add `vue-i18n` to the frontend with `src/i18n.js` (legacy mode off, fallback German), `src/locales/de.json` and `src/locales/en.json`. Dates and numbers use `Intl` with the active locale: `de-AT` or `en-GB`.
    3. `settingsStore` gets `language`, loaded and saved with the theme. Before login, the last choice in this browser applies, or German. After login, the server's value wins.
    4. One component `src/components/settings/LanguageSwitch.vue` (Deutsch, English; a `UiSegmented`). It goes into today's account dropdown in `LayoutView.vue` (FE5 moves it into `AccountMenu.vue`), into `GeneralSettings`, and onto the login page next to the theme toggle.
    5. Move the FE3 texts into the message files: `taskStatus.js` labels, `dueLabel.js` and `remaining.js` with plural rules, and the base components' fixed texts.
    6. `check:i18n`: `scripts/check-i18n.mjs` checks that `de.json` and `en.json` have the same keys and no unused keys. ESLint `@intlify/vue-i18n/no-raw-text` runs as an error for every `.vue` file except those on `scripts/check-i18n.baseline.json`, today's files with raw text. Each screen milestone removes its files; FE17 deletes the baseline. Add it to CI.
    7. `vitest.setup.js` installs i18n with German globally, so existing text assertions keep passing.
    8. Add `frontend/README.de.md` as the German twin of `frontend/README.md`, covering the style layer, the checks, the screenshot script and the language setup.
  - Done when:
    - Backend:
      - `user-settings.service.spec.ts`, `users.controller.spec.ts` and `test/user-settings.e2e-spec.ts` cover: language read with the default `de`; language saved; `fr` rejected with 400; theme and language saved independently
      - `npx jest`, `npm run test:e2e`, lint, knip and depcruise pass in CI
      - the Prisma migration applies to the test database
    - Frontend:
      - `settingsStore.spec.js`: language loaded after login, saved on switch, the server's value wins over the browser's
      - `i18n.spec.js`: German fallback for a missing English key; plural forms in both languages for "in 1 Tag" / "in 3 Tagen" and "in 1 day" / "in 3 days"
      - `dueLabel.spec.js` and `remaining.spec.js` in both languages
      - `scripts/check-i18n.spec.js`: missing key, unused key, raw text in a non-baseline file
      - `LanguageSwitch.spec.js`: the current language is marked, switching calls `settingsStore.setLanguage` and the texts change; `GeneralSettings.spec.js` and `LoginView.spec.js` cover where it appears
    - `npm run check:i18n` passes in CI.
    - The screenshot script supports `--lang de|en`; `/ui-katalog` and `/login` pass C4–C6 in both languages.
    - C1–C3 pass.
  - Risk: medium.
    - First backend change of the redesign: the migration and DTO must not touch anything else.
    - English texts are often longer than German ones, and the other way round; C5 runs in both languages from now on.
    - Every existing test that asserts German text keeps passing through the global German setup.

- [x] **FE5: App shell (sidebar, top bar, search, phone navigation)**
  - Why: the shell in every approved frame; `06_…:68` (toggle top right), T76 (gear in the sidebar), T42 and T43 (search), T44 and T45 (notifications); Q12; W2, W3, W4, W8.
  - Steps:
    1. Split `src/views/LayoutView.vue` (705 lines) into `src/components/layout/`:
       - `AppSidebar.vue`
       - `AppTopbar.vue` (logo mark and wordmark, search, theme toggle, `NotificationMenu.vue`, `AccountMenu.vue`)
       - `BottomNav.vue`
       - `MoreSheet.vue`
       - `NewTaskFab.vue`
       - `SearchResults.vue` restyled
       `LayoutView` keeps only the grid and `<router-view>`.
    2. Sidebar per role:
       - main group: "Neue Aufgabe" button, Übersicht, Aufgaben (open count), Kalender, Chat (unread count), Dokumente, Notizen, Vorlagen
       - Schule: Klassen (teacher, admin), Stundenplan, Noten (student)
       - Verwaltung (admin, superuser): Benutzer & Rechte with the gear, Audit-Log, Fächer, Räume, Abteilungen
       - The account menu gets "Meine Rechte" (`/permissions`), which fixes W3.
    3. Search placeholder "Aufgaben, Projekte und Personen suchen", "Suchen" on phones; the `/` shortcut focuses it.
    4. Below 900 px: the bottom bar with Übersicht, Aufgaben, Kalender, Chat and Mehr; "Mehr" opens `MoreSheet` with the remaining items; plus the floating "+".
    5. The logo mark goes to `src/assets/logo-mark.svg`, cropped from `logos/EffSync.svg` and unchanged otherwise (I5).
  - Done when:
    - `AppSidebar.spec.js`: the items for student, teacher, admin and superuser; the gear only for admin and superuser; `aria-current="page"` on the active item; the counts.
    - `AppTopbar.spec.js`: the toggle calls `settingsStore.toggleDark`; its label switches between "Dunkles Design" and "Helles Design"; the badge shows the unread count; `/` focuses the search.
    - `BottomNav.spec.js` and `MoreSheet.spec.js`: Esc closes, focus returns to "Mehr", items per role.
    - `SearchResults.spec.js` and `searchStore.spec.js` pass.
    - `LayoutView.vue` has at most 150 lines.
    - C1–C10 pass for `/dashboard` and `/tasks` as hosts of the shell.
    - Checklist against 1-2, 4-2, 14-2 and 16-2, shell regions only:
      - logo and wordmark top left
      - search centered on the top bar
      - toggle, bell with badge and avatar top right
      - sidebar groups with labels and the "Neue Aufgabe" button
      - active item as a tinted pill
      - content on a white sheet with radius 20
      - on phones: no sidebar, the bottom bar with 5 items, the floating "+"
  - Risk: medium. Until their milestone, old views sit inside the new shell and look mixed; that's expected and noted in FRONTEND_PROGRESS.

### Screens (most used first)

- [x] **FE6: Login and account pages**
  - Why: frames [9-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=9-2) and [8-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=8-2); FA-01, FA-04, FA-06 and UC-01b, FA-07; T31, T48, T49, T52.
  - Steps:
    - `LoginView.vue` (392 lines), including the 2FA code step.
    - `RegisterView.vue`, `ForgotPasswordView.vue`, `ResetPasswordView.vue`.
    - `AuthCallbackView.vue` (loading and error state), `NotFoundView.vue`.
    - Full logo, centered card, theme toggle top right, Google button "Mit Google anmelden" without a logo (I3).
  - Done when:
    - `LoginView.spec.js` passes, plus new cases:
      - the 2FA step shows one field with `inputmode="numeric"` and `maxlength="6"`, and a 401 shows "Der Code ist falsch oder abgelaufen."
      - username or e-mail are both accepted (T49)
      - the Google button text
    - `ResetPasswordView.spec.js` and `AuthCallbackView.spec.js` pass; `oauth-callback.cy.js` passes.
    - C1–C10 pass for `/login`, `/register`, `/forgot-password`, `/reset-password` and a 404 route.
    - Checklist against 9-2 and 8-2:
      - full logo centered above the card
      - heading "Anmelden" and the line "Willkommen zurück bei EffSync"
      - labels above the fields
      - "Passwort vergessen?" right-aligned
      - full-width primary button
      - divider "oder", Google button, "Noch kein Konto? Registrieren"
      - toggle top right
      - on phones: the card without a shadow at full width
  - Risk: low.

- [x] **FE7: Dashboard, with P1**
  - Why: frames [1-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=1-2), [4-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=4-2), [14-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=14-2) and [16-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=16-2); FA-30–35, UC-03, UC-22, T37–T41, T83 (`06_…:70`); **P1** (`08_…:280`, F8).
  - Steps:
    1. Split `DashboardView.vue` (443 lines) into `src/components/dashboard/`:
       - `DashboardGreeting.vue` (greeting, date, open grading count, quick actions "Neue Aufgabe" and "Chat öffnen")
       - `KpiStrip.vue` (Offene Aufgaben, Klassen for teachers or Abteilungen for admins, Geteilte Dokumente, Notizen; each links to its area)
       - `DueSoonList.vue`
       - `ProjectProgressList.vue` (exists)
       - `TrendChart.vue` (exists; weekly and monthly through `UiSegmented`)
       - `TodayLessons.vue`
       - `StatusDistributionChart.vue` (doughnut) and `TaskProgressChart.vue` (completion rate, average progress, overdue, total)
       - `TopMembersList.vue`
       - `QuickNote.vue`
    2. The chart colors come from the tokens at render time (`getComputedStyle`) and update when the theme changes.
    3. The old KPI cards Stundenplan, Abteilungen, Fächer and Räume are dropped from the dashboard; they're in the sidebar since FE5 (W3). T83 names only the four that stay.
  - Done when:
    - `dashboardMetrics.spec.js` and `metricsStore.spec.js` pass.
    - New: `DashboardGreeting.spec.js` (**P1**: both quick actions present; "Neue Aufgabe" opens the task form; "Chat öffnen" routes to `Chat`).
    - New: `KpiStrip.spec.js` (the four KPIs per role, links).
    - New: `DueSoonList.spec.js` (sorted by deadline, at most 5, chips from `dueLabel`).
    - New: `TrendChart.spec.js` (switching weekly to monthly reloads; colors read from CSS variables).
    - F8 marked done in THESIS_ALIGNMENT.md.
    - C1–C10 pass for `/dashboard` as teacher, student and admin.
    - Checklist against 1-2, 4-2, 14-2 and 16-2:
      - greeting at 28 px with the date line, quick actions right (desktop) or full width (phone)
      - KPI strip of 4 in one bordered row (2×2 on phones)
      - left column: Demnächst fällig with date tiles and chips, Aktive Projekte with bars, Trends with the segmented control
      - right column: Heute with the current lesson highlighted, Statusverteilung donut with legend and 4 metrics, Top 5, Schnelle Notiz
      - one column on phones in that order
  - Risk: medium. Chart.js reads colors once per chart; theme switching needs a re-render that is tested.

- [x] **FE8: Task board with drag and drop, with P2**
  - Why: frames [3-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=3-2), [5-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=5-2), [22-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=22-2) and [23-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=23-2); decisions Q7, Q8, Q9, R1, R2; FA-20, FA-24, FA-25, UC-04, UC-12; T20, T57, T58, T100; "Taskliste mit Filter- und Sortierfunktion" (`03_…:139`); **P2** (`08_…:281`, F9).
  - Steps:
    1. `TaskView.vue` hosts the board and the list. The view is kept in the query (`/tasks?ansicht=liste`) so it survives a reload; the board is the default.
    2. New components in `src/components/tasks/`:
       - `TaskBoard.vue`, `TaskColumn.vue` (five columns from `taskStatus.js`; only top-level tasks, Q8)
       - `TaskToolbar.vue` (replaces `TaskFilters.vue`): Meine Aufgaben, Priorität, Fälligkeit, Tags and sorting, still computed by `useTaskFilters`
       - `TaskCard.vue` rewritten (590 lines today):
         - priority flag
         - title
         - due date at 13 px semibold
         - `DueChip` (**P2**)
         - subtask progress
         - tags, comment and file counts, members
         - lock for private tasks
         - status menu (`UiMenu`) as the keyboard path
       - `TaskList.vue` restyled as the compact list view with a `StatusChip` per row
    3. `src/composables/useBoardDragDrop.js`:
       - pointer events for mouse and touch, a drop-target highlight, autoscroll near the edges, Esc cancels
       - a drop calls the existing task-store status update
       - a drop into Erledigt below 100 % progress is refused with "Erst bei 100 % Fortschritt erledigt" and doesn't call the store (T100)
       - locked tasks can't be dragged (`TaskLockNotice`)
       - a 403 from the server rolls the card back and shows the server's message
    4. Phones (R1, R2): columns stacked at full width, the filter row and status chips wrap, the chips stay pinned and jump to their column, and an `IntersectionObserver` highlights the column in view.
  - Done when:
    - `useBoardDragDrop.spec.js`: drag across columns emits a move; a drop on the same column emits nothing; Esc cancels; touch events; autoscroll is triggered near the edge.
    - `TaskBoard.spec.js`:
      - 5 columns in order with counts
      - subtasks aren't cards
      - a drop into Erledigt at 60 % shows the message and doesn't call the store
      - the keyboard status menu moves a card
      - a 403 rolls back
    - `TaskCard.spec.js` rewritten (**P2**): the due date and chip variants for tomorrow, 3 days, overdue and no deadline; priority classes for all four levels; the lock for private tasks; no emoji.
    - `useTaskFilters.spec.js`, `taskStore.test.js`, `taskStore.rules.spec.js` and `TaskView.spec.js` pass. The `taskStore.js` coverage stays at or above 90 %.
    - `create-task.cy.js` is updated to the new markup and passes.
    - F9 marked done.
    - `TaskCard.vue` has at most 300 lines.
    - C1–C10 pass for `/tasks` and `/tasks?ansicht=liste`.
    - Checklist against 3-2, 5-2, 22-2 and 23-2:
      - title "Aufgaben" with subtitle, view switch and "Neue Aufgabe" top right
      - toolbar row with the filter field, chips and sorting on the right
      - five tinted columns with a status chip, count and "+"
      - cards as listed in step 2
      - "Aufgabe hinzufügen" under Offen
      - on phones: icon-only view switch, wrapping filter row, pinned wrapping status chips, stacked full-width columns, nothing past the edge
  - Risk: high. Drag and drop across mouse, touch and keyboard, plus optimistic updates with rollback.

- [x] **FE9: Task detail panel, with P3 (deadline box)**
  - Why: frames [6-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=6-2) and [7-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=7-2); decisions Q10, Q11, R2; FA-22, FA-23, UC-11, UC-13, UC-21, UC-23; T09, T29, T74, T99, T105.
  - Steps:
    1. The route `/tasks/:id` (name `TaskDetail`) as a child of `/tasks`, so the board stays behind the panel; `/tasks?task=<id>` redirects to it. `searchStore.targetOf` returns `TaskDetail`.
    2. `TaskDetailPanel.vue`:
       - header: close, project and class, "Chat zur Aufgabe", copy link, `UiMenu` with Bearbeiten, Als Vorlage speichern and Löschen
       - section tabs Übersicht, Teilaufgaben, Abgaben, Kommentare
       - `DeadlineBox.vue` (`remaining.js`)
       - meta list with inline status, priority and progress through the existing store actions
       - description
       - `SubtaskList.vue` with the rule summary and "Regel bearbeiten" (opens `RuleBuilder`)
       - `TaskMembersList.vue` restyled (R/W/X with German tooltips)
       - new `TaskSubmissions.vue`: `documentStore` filtered by `task_id`; upload with the existing 25 MB check; "Bewerten" opens `DocumentGradeDialog`
       - `TaskComments.vue` and `TaskGradeRemarks.vue` restyled
    3. On desktop a 560 px panel over a dimmed board; on phones full screen with the 4-column tab bar (R2). Focus trap, Esc, and focus back to the card.
  - Done when:
    - `TaskDetailPanel.spec.js`: loads by id; an unknown id shows "Aufgabe nicht gefunden"; Esc closes and focus returns to the card; the tabs scroll to their sections; the menu items per permission.
    - `TaskSubmissions.spec.js`: a student sees their own submission and the upload; a teacher sees all and "Bewerten"; filtering by `task_id`; the 25 MB message.
    - `DeadlineBox.spec.js`: soon, overdue and no-deadline variants.
    - `TaskMembersList.spec.js`, `TaskComments.spec.js`, `TaskGradeRemarks.spec.js`, `TaskLockNotice.spec.js`, `TaskMemberFlags.spec.js` and `tests/integration/TaskMembers.integration.spec.js` pass.
    - `searchStore.spec.js` is updated for the route; `guards.spec.js` passes.
    - `documents.cy.js` passes.
    - C1–C10 pass for `/tasks/<seed project id>` as teacher and student.
    - Checklist against 6-2 and 7-2:
      - panel over a dimmed board, header actions as listed
      - title at 22 px, the yellow deadline box with "Noch …" and the date
      - meta list of five rows
      - Teilaufgaben with the rule box and checkboxes
      - Mitglieder with R/W/X
      - Abgaben with grade or "Bewerten"
      - Kommentare with @mentions and the input
      - on phones: full screen with the 4-column tabs and nothing past the edge
  - Risk: high. The largest screen; it reuses many existing components and changes how tasks open.

- [x] **FE10: Task form, templates, rules and dialogs, with P3 (form hint)**
  - Why: UC-10 (`05_…:646-655`, T72), T100, T105, T109, T110; **P3** (`08_…:282`, F10).
  - Steps:
    1. `TaskForm.vue` (707 lines) becomes a `UiDialog` for create and edit, with sections for basics, deadline, members, template and subtasks. Edit opens from the panel's "Bearbeiten".
    2. `DeadlineField.vue`: date plus a required time, with a live hint "noch 3 Tage, 4 Std." (**P3**) that turns red in the past.
    3. Restyle `TaskTemplateSelector`, `SubtaskBuilder`, `RuleBuilder`, `RuleNode`, `RuleVisualizer` (names kept), `TaskDeleteDialog` (type-the-title kept), `GradeModal` (606 lines, split) and `TaskMemberRemoveDialog`.
  - Done when:
    - `TaskForm.spec.js` and `TaskForm.templates.spec.js` pass, plus new cases: the P3 hint text for +2 days 4 h, +0 days and the past; a missing time shows "Bitte auch eine Uhrzeit angeben."; a template prefills (T110).
    - New `TaskDeleteDialog.spec.js`: the delete button stays disabled until the exact title is typed; the comparison is case-sensitive (T109).
    - `taskStore.rules.spec.js` passes.
    - `GradeModal.vue` has at most 400 lines.
    - F10 marked done.
    - C1–C10 pass for the create dialog, edit dialog, delete dialog and rule builder, opened by the screenshot script (design-system checklist; dialogs have no approved frame).
  - Risk: medium.

- [x] **FE11: Calendar**
  - Why: frames [10-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=10-2) and [13-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=13-2); FA-50, FA-51, UC-05; T12, T60.
  - Steps:
    - `CalendarView.vue`, `CalendarDayView`, `CalendarWeekView`, `CalendarMonthView`, `CalendarYearView`, `CalendarTaskList`, `CalendarLessonsLayer`.
    - `calendar.css` (962 lines) moves to tokens.
    - Toolbar: Heute, previous and next, the title, "Stunden einblenden", and Tag, Woche, Monat, Jahr.
    - Phones: day dots plus the selected day's agenda.
    - Dragging a deadline keeps working (`useCalendarDragDrop`).
  - Done when:
    - `CalendarView.spec.js`, `useCalendarDragDrop.spec.js` and `useCalendarUtils.test.js` pass.
    - New: on phones the agenda lists the selected day's tasks and lessons; Tag, Woche, Monat and Jahr switch views (T12).
    - `calendar.css` is off the color baseline.
    - C1–C10 pass for `/calendar` in all four views.
    - Checklist against 10-2 and 13-2:
      - toolbar as listed
      - month grid with tinted weekends and today as a filled circle
      - events as chips colored by priority or status with icons
      - lessons as plain rows
      - legend row
      - on phones: dots and the agenda panel
  - Risk: medium. The week and day views have drag-and-drop edge cases (PROGRESS #144 notes on `dragTo`).

- [x] **FE12: Chat**
  - Why: frames [12-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=12-2) and [11-2](https://www.figma.com/design/c9Q8eU1yUp5u0W804zeRvD?node-id=11-2); FA-40, FA-41, UC-06; T29, T112–T114; usability finding on white space (`08_…:214`).
  - Steps:
    - `ChatView.vue`, `ChatRoomList`, `ChatRoomItem`, `ChatWindow`, `ChatMessage`, `ChatInput`, and the modals `CreateDirectModal` and `CreateGroupModal`.
    - Groups and direct chats in two lists.
    - "Zur Aufgabe" links to `TaskDetail`.
    - Phones: the room list, then the conversation with back.
  - Done when:
    - `ChatRoomItem.spec.js` and `chat.spec.js` pass.
    - New `ChatWindow.spec.js` (back button on phones; task link for a task room; typing hint).
    - New `ChatMessage.spec.js` (own versus other bubble; file attachment).
    - C1–C10 pass for `/chat` and `/chat?room=<id>`.
    - Checklist against 12-2 and 11-2:
      - 300 px room list with search and "Neu"
      - rooms with the last message, time and unread badge
      - conversation header with members and "Zur Aufgabe"
      - date separators
      - compact bubbles, own messages right in primary
      - file card
      - composer with attach and send
      - on phones: one pane at a time
  - Risk: low.

- [x] **FE13: Documents, grades, notes and templates**
  - Why: UC-13, UC-23; T08, T73, T74, T110, T111; design-system frame 2-2.
  - Steps:
    - Split `DocumentView.vue` (796 lines) into an upload area, a list and the grade components (`DocumentGradeRow`, `DocumentGradeDialog` restyled).
    - `GradesView.vue`.
    - `NoteView.vue` with `NoteForm` and `NoteDeleteDialog`.
    - `TemplateView.vue` with `TemplateCard`, `TemplateForm`, `TemplateList` and `TemplateDeleteDialog`.
    - Empty states that say how to start ("Noch keine Notizen. Halte deinen ersten Gedanken fest." and the like).
  - Done when:
    - `DocumentGradeDialog.spec.js`, `DocumentGradeRow.spec.js`, `documentFiles.spec.js`, `GradesView.spec.js` and `TemplateForm.spec.js` pass.
    - New empty-state tests for notes, templates and documents; the 25 MB rejection message test (T08).
    - `DocumentView.vue` has at most 500 lines.
    - `documents.cy.js` passes.
    - C1–C10 pass for `/documents`, `/grades` (student), `/notes` and `/templates` (design-system checklist).
  - Risk: medium. `DocumentView` holds upload and grading logic that must not change.

- [x] **FE14: School organisation**
  - Why: UC-20; T26 (`05_…:60`).
  - Steps:
    - `ClassListView`, `ClassDetail`, `ClassForm`, `ClassDeleteDialog`.
    - `SchedulesView` (640 lines; split the week grid into a component), `ScheduleForm`, `ScheduleDeleteDialog`.
    - `DepartmentView`, `SubjectView`, `RoomView` and `SchoolCatalog`, plus the department dialogs.
  - Done when:
    - `SchoolCatalog.spec.js` and `schoolStores.spec.js` pass.
    - New `ClassDetail.spec.js` (add and remove members as a teacher; read-only for others).
    - `SchedulesView.vue` has at most 450 lines.
    - C1–C10 pass for `/classes`, `/classes/<id>`, `/schedules`, `/departments`, `/subjects` and `/rooms` (design-system checklist).
  - Risk: low.

- [x] **FE15: Administration**
  - Why: UC-30, UC-31, UC-32, UC-40; T33, T75, T76, T77; gear in the sidebar (`07_…:35`).
  - Steps:
    - `AdminView.vue` (732 lines) gets tabs Konten, Rollen & Rechte, Systemkonfiguration.
    - `UserAccountCard`, `UserAccountForm`, `UserRolesCard`, `UserPermissionsCard` (time-limited permissions with Gültig ab and Gültig bis), `SystemConfiguration`.
    - Delete `admin-card.css` and `admin-card-dark.css`.
    - `AuditLogView` and `PermissionsDetailView`.
  - Done when:
    - `AdminView.spec.js`, `AuditLogView.spec.js`, `UserAccountForm.spec.js`, `UserPermissionsCard.spec.js`, `UserRolesCard.spec.js` and `SystemConfiguration.spec.js` pass.
    - Both admin CSS files are gone.
    - `AdminView.vue` has at most 400 lines.
    - C1–C10 pass for `/admin/users` (each tab), `/admin/audit-log` and `/permissions` as admin and superuser (design-system checklist; the gear item is active on `/admin/users`).
  - Risk: low.

- [x] **FE16: Profile, settings and notifications**
  - Why: FA-05, FA-06, FA-42–44, UC-02, UC-08; T31, T44–T47, T68.
  - Steps:
    - `UserProfileView.vue` (648 lines) gets tabs Profil, Sicherheit, Benachrichtigungen, E-Mail.
    - `AvatarEditor`, `SecurityTab` (password, 2FA setup with QR code), `NotificationsList`, `EmailPreferences`.
    - `SettingsView` with `GeneralSettings` (theme Hell and Dunkel through the same server setting) and `CalendarSettings`.
    - `DeadlineToast` restyled.
  - Done when:
    - `UserProfileView.spec.js`, `AvatarEditor.spec.js`, `UserAvatar.spec.js`, `SecurityTab.spec.js`, `NotificationsList.spec.js`, `GeneralSettings.spec.js`, `emailPreferences.spec.js` and `notificationStore.spec.js` pass.
    - `email-preferences.cy.js` and `notifications.cy.js` pass.
    - `UserProfileView.vue` has at most 450 lines.
    - C1–C10 pass for `/profile/<id>` (each tab) and `/settings`.
  - Risk: low.

### Finish

- [x] **FE17: Clean-up and final verification**
  - Why: the Definition of done; T131; NFA-15.
  - Steps:
    1. Remove the `dark-mode` body class from `settingsStore` and every `dark-mode` selector. Remove what is left of the old `style.css` (login, card and global `!important` rules).
    2. Delete `check-colors.baseline.json` and `check-i18n.baseline.json`; `check:colors` and `check:i18n` become strict (no baseline).
    3. T131 becomes Implemented with its evidence; F8–F10 marked done; the status summary in THESIS_ALIGNMENT.md updated.
    4. Run the screenshot script on all routes in Chromium and Firefox, in German and English. Copy the final set to `documents/redesign/after/`.
    5. Update `README.md`, `README.de.md`, `frontend/README.md` and `frontend/README.de.md`: the screenshots and the style layer (tokens, base components, checks, languages).
    6. A full `design:accessibility-review` and `design:design-critique` over all screens, with the findings fixed.
  - Done when every box in section 3 is ticked and the evidence is in FRONTEND_PROGRESS.md.
  - Risk: low to medium. Removing the old dark-mode layer may reveal screens that still relied on it; the screenshot run over all routes catches them.

**Order:** FE1 → FE2 → FE3 → FE4 → FE5 → FE6 → FE7 → FE8 → FE9 → FE10 → FE11 → FE12 → FE13 → FE14 → FE15 → FE16 → FE17. FE8 to FE10 belong together (board, detail, form) and run back to back.

## 6. Workflow per milestone

Run with the `loop` skill, one milestone after the other:

1. **Tests first:** write or adjust the component and unit tests the milestone's "Done when" names. New tests fail before the change, or are characterization tests of behavior that must stay.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including C1–C10. If one fails, fix it and verify again, **looping until all are met**.
4. Run the **`code-review` skill on the milestone's diff**. Fix findings in the same milestone (or as a small `#147: fix: …` commit after it).
5. Add the **FRONTEND_PROGRESS.md entry**:
   - date and milestone
   - Done, with commit hashes
   - Verified, with the commands, numbers and screenshot paths
   - Learned
   - Failed or open
6. **Tick the checkbox** in this file.
7. **Commit like a human:**
   - `#147: <type>: <description>`, e.g. `#147: feat: task board with drag and drop`, with a few short bullet lines if useful
   - no `Co-Authored-By` or `Claude-Session` trailers
   - never push
8. **Next milestone.**

**Stop and ask** when a milestone hits a decision this file doesn't cover, a "Done when" can't be met, a test reveals behavior that contradicts the thesis, or a design needs a backend change. The answer goes into the Decisions log before work continues.

## Open questions

- **O1 Edge (T71, NFA-15):** Playwright on this Linux machine can run Chromium and Firefox, not Edge. Checking Edge needs Windows (or Edge for Linux installed here). Until you decide, T71 stays Partial as after #144.

## Decisions log

- **D0 Issue and branch** (2026-11-17): issue #147. The work goes on the existing branch `147-frontend-redesign` (renamed by you from `147-frontend-redesing`), which has the CI badge commit `da7b1a2` on top of `main`. `main` and `development` both contain the backend refactor #144.
- **Q1 Changing the usability-tested design** (2026-11-17): yes, the redesign may change it. `10_…:26` is about Capacitor bringing no UI system of its own, not a ban on changing the design. The thesis figures `dashboard_darkmode.png`, `admin_rollen_permissions.png` and `task_delete_dilog.png` stay as a record of the state at submission. The behavior they show stays: KPIs, charts, the gear icon in the left sidebar (T76), the type-the-title delete dialog (T109) and the toggle in the top right.
- **Q2 CSS variables only** (2026-11-17): `06_…:68` is added to THESIS_ALIGNMENT.md as claim **T131** (status Partial until the redesign is done, then Implemented). A CI check fails on color literals (hex, `rgb()`, `hsl()`, named colors) in `src/**/*.{vue,css}` outside the token file.
- **Q3 Bootstrap 5** (2026-11-17): stays. Its `--bs-*` variables are mapped to the design tokens for light and dark mode. No framework swap.
- **Q4 Icons** (2026-11-17): **Lucide** (`lucide-vue-next`, ISC license, tree-shaken SVG components). New dependency. Emoji are removed from the UI.
- **Q5 Font** (2026-11-17): **Inter**, self-hosted through `@fontsource-variable/inter`. New dependency. No request to Google Fonts.
- **Q6 Brand color** (2026-11-17): primary is the logo blue `#004aad`, lightened in dark mode until it reaches 4.5:1 contrast. The neutral grays are derived from the logo gray `#737373`. The logo is shown in the sidebar.
- **Q7 Board and list** (2026-11-17): `/tasks` shows the board by default, with a switch to a compact list view. Filtering and sorting (`useTaskFilters`) work in both views, so the "Taskliste mit Filter- und Sortierfunktion" (`03_…:139`) still exists.
- **Q8 Board cards** (2026-11-17): only projects (top-level tasks, decision Q2 of #144) are cards. A card shows its subtask progress, and the detail lists the subtasks. There are five columns, one per `task_status` (TODO, IN_PROGRESS, IN_REVIEW, ON_HOLD, COMPLETED). "Überfällig" is a badge, not a column.
- **Q9 Drag and drop** (2026-11-17): our own composable `useBoardDragDrop` with pointer events for mouse and touch, modeled on `useCalendarDragDrop.js`, plus a keyboard alternative (a status menu on the card). No new dependency. The status changes through the existing task store (`PATCH /tasks/:id`). A drop into "Abgeschlossen" below 100 % progress is refused in the UI (T100).
- **Q10 Task detail** (2026-11-17): a side panel over the right side of the board (full screen on phones) with its own route `/tasks/:id`. Search results and notifications link to it. Editing happens inline in the panel. The route is frontend-only.
- **Q11 Submissions in the detail** (2026-11-17): yes, view, upload and grade. The data comes from the existing `GET /documents`, filtered by `task_id` in `documentStore`. No backend change. `/documents` stays as the overview.
- **Q12 Mobile navigation** (2026-11-17): below the tablet breakpoint, a bottom tab bar with Dashboard, Aufgaben, Kalender, Chat and "Mehr". "Mehr" opens the full menu as a sheet.
- **Q13 P1–P3** (2026-11-17): included, each in its screen's milestone: P1 in the dashboard, P2 in the board, P3 in the task detail and form. Each one gets a test. Audit items F8–F10 are marked done.
- **Q14 Screenshot script** (2026-11-17): `@playwright/test` becomes a frontend devDependency, with a script `frontend/scripts/screenshots.mjs` that anyone can rerun. It doesn't run in CI, because it needs the backend and a seeded database.
- **Q15 Cypress** (2026-11-17): each milestone updates the specs for its screen. A new CI job runs Cypress against the Vite dev server; most specs already stub the API with `cy.intercept`.
- **Q16 800-line limit** (2026-11-17): an npm script `check:size` fails if a `.vue` file in `src` has more than 800 lines. It runs in the frontend CI job.
- **R1 Phone board layout** (feedback round 1, 2026-11-17): on phones, the board columns don't scroll sideways with the next column peeking in. They stack vertically at full width: all of "Offen", then "In Arbeit" below it, then "In Prüfung", "Pausiert" and "Erledigt". The status chips above the board stay pinned at the top while scrolling and jump to their section; the highlighted chip follows the section in view. All other screens were accepted as shown in round 1.
- **R2 Nothing past the screen edge on phones** (feedback round 2, 2026-11-17): rows of chips and controls wrap instead of scrolling sideways. The board's filter row (Meine Aufgaben, Priorität, Fälligkeit) and status chips wrap onto a second line. The same rule applied to the other screens: on phones the task detail's four tabs become equal columns with an icon above a short label, the progress bar shrinks to fit, the chat header shortens long names with an ellipsis, and the login's Google button reads "Mit Google anmelden". Checked at 320 and 375 px in both themes: no element extends past the right edge (`scrollWidth` equals the viewport). axe-core: 0 violations on all 7 pages.
- **A1 Design images approved** (2026-11-17): the frames and screenshots in section 2 are approved, including R1 and R2. The image questions I1–I6 are accepted as shown:
  - I1 status labels Offen, In Arbeit, In Prüfung, Pausiert, Erledigt
  - I2 the nav label "Übersicht"
  - I3 the Google button without a logo
  - I4 "Neue Aufgabe" both in the sidebar and as the dashboard quick action
  - I5 the logo unchanged in dark mode
  - I6 student and admin screens follow the same system
  The approved files are in `documents/redesign/approved/`, the mockup source in `documents/redesign/mockups/`.
- **Q17 Progress log** (2026-11-17): the redesign logs into a new FRONTEND_PROGRESS.md in the format of PROGRESS.md; GOALS.md and PROGRESS.md (#144) stay untouched.
- **Q18 Lucide package** (2026-11-17): `@lucide/vue` (maintained, 1.74.0) instead of `lucide-vue-next` (frozen at 1.0.0 since March 2026). Same icons and license; refines decision Q4.
- **L1 Two languages** (2026-11-17, changes ground rule 6 "The UI language stays German"): the UI exists in German and English through `vue-i18n`, and code-facing docs exist in both languages: `frontend/README.de.md` next to `frontend/README.md`, as `README.de.md` already does for the root. Code, comments and identifiers stay English (B2 of #144); planning files (FRONTEND_GOALS.md, FRONTEND_PROGRESS.md) stay English.
- **L2 Language saved per user on the server** (2026-11-17): German is the default. The choice is saved like the theme, in `user_settings.language` through `GET/PATCH /users/me/settings`. This is the only approved backend change of the redesign (exception to ground rule 5). Before login, the browser's last choice or German applies.
- **L3 When** (2026-11-17): the language setup is milestone FE4, right after the tokens and base components, so every later screen milestone writes its texts in both languages at once. FE17 checks completeness.
- **L4 Backend texts stay German** (2026-11-17): e-mails, notification texts and server error messages are not translated; the redesign doesn't touch them.
- **T1 Resetting the test database** (2026-11-18): the backend E2E tests run `prisma migrate reset --force` on the disposable test database `effsync_test` (Docker container on port 5433, tmpfs). You allowed this for FE4 and later milestones, for that database only, never `devdb`. After an E2E run, the container is recreated and filled with the demo seed for the screenshots.
- **K1 Student KPIs** (2026-11-18, FE7; the plan named only teachers and admins): students see four tiles: Offene Aufgaben, Heute fällig (their tasks due today, links to the task list), Noten (their graded submissions, links to `/grades`) and Notizen. Geteilte Dokumente is left out for students; documents stay in the sidebar. Teachers: Offene Aufgaben, Klassen, Geteilte Dokumente, Notizen. Admins: Abteilungen instead of Klassen.
- **K2 The user's own lessons** (2026-11-18, FE7; a second approved exception to ground rule 5, next to L2): `GET /lesson-slots` returns every slot of the school, so the dashboard's "Heute" panel couldn't show only my lessons. New route `GET /lesson-slots/mine` (permission `view_schedules`, like `GET /lesson-slots`): a teacher gets the slots with `teacher_id` = their user, a student the slots of their class's schedule (`students.class_id` → `classes.schedule_id`), everyone else an empty list. Each slot carries the subject, room and class names. No schema change; covered by unit and E2E tests. The existing routes don't change.
- **K3 Comment and file counts on the cards** (2026-11-18, FE8; a third approved exception to ground rule 5, next to L2 and K2): `GET /tasks` (and the other task reads with relations) also return `_count` of the task's comments and attached documents (`comments`, `task_documents`), so the board shows them without one request per card. No schema change; the existing fields stay; covered by unit and E2E tests.
- **K4 Private tasks** (2026-11-18, FE8): there is no private flag. A task counts as private when I created it, nobody else is assigned and it has no other members (a personal to-do, PRODUCT.md). The card shows "Privat" with a lock; computed in the frontend, no backend change.
- **K5 Deadlines in local time** (2026-11-19, FE10): the task form and the unlock dialog read and write the date and time in the browser's local time zone, as the board, panel, dashboard and calendar already show it. What you enter is what the card shows. Saved deadlines keep their instant; a deadline saved with the old form (read as UTC) shows 1 to 2 hours later in Austria.
- **K6 Completed tasks in the calendar** (2026-11-19, FE11): shown, as in frame 10-2, as green chips with a check mark; they can't be dragged. FA-50 asks for tasks by due date, not only open ones. Before, the calendar hid them.
- **K7 The calendar's lessons** (2026-11-19, FE11): the user's own lessons from `GET /lesson-slots/mine` (K2), with subject, class and room names, instead of every lesson slot of the school labelled "Fach 3". Users without lessons see none.
- **K8 Lessons in the month view** (2026-11-19, FE11): with "Stunden einblenden" on, only on today's cell, as in 10-2 (they repeat every week). The week and day views show them in the time grid; on phones the selected day's agenda lists them.
- **K9 A click on a calendar chip** (2026-11-19, FE11): opens the task form dialog with comments and remarks (FE10's `thread`), so the user stays in the calendar.
- **K10 Last message in the room list** (2026-11-19, FE12): approved backend change. `GET /chat-rooms` includes each room's newest message (text, author, time); the list sorts by it. No schema change.
- **K11 Unread badges** (2026-11-19, FE12): counted in the browser session only. A message arriving by socket for a room that isn't open counts as unread until the room is opened. No "gelesen" receipts. Real read tracking is a future-work item.
- **K12 Chat attachments** (2026-11-19, FE12): uploaded through the existing documents API (25 MB, the allowed formats). The message carries `document:<id>` in `file_path`. The card shows name and size and downloads through the documents API. **Corrected the same day:** students may only read their own and shared documents, and no route writes shares, so room members couldn't have opened the file. Approved backend change: the document access check also allows a document named in a message (`document:<id>`) of a room the user is an active member of. No schema change. Also approved: a message's `file_path` must be `document:<id>` of a document the sender may read (403 otherwise), so nobody opens a foreign document to a room; and the socket's `chat:send` takes the optional `file_path`, so attachments arrive live.
- **K13 Editing the own profile** (2026-11-19, FE16): approved backend change. `PATCH /users/me` lets the signed-in user change their own first name, last name and e-mail (validated, e-mail unique); username and role stay with the administration. Before, "Profil bearbeiten" only wrote to the browser's localStorage.
- **K14 Another person's profile** (2026-11-19, FE16): admins see it read-only (GET /users/:id); everyone else is sent to their own profile. Before, the page showed the signed-in user's data under the other id.
- **K15 Calendar settings** (2026-11-19, FE16): stored in the user's server settings (backend change: new columns on `user_settings`, a migration, the settings DTO) and used by the calendar: hide completed tasks, only my tasks, lessons shown by default, the time grid's start hour. The other old options (status and priority filters, notes and events, end hour) are dropped. Before, they were saved to localStorage and nothing read them.
- **K16 E-mail options** (2026-11-19, FE16): the E-Mail tab offers only what the backend sends: deadline mails and mention mails, each saved on toggle. Comment mails and the digest (stored, never sent) are hidden and recorded as future work F13 in THESIS_ALIGNMENT.md.
- **K17 Own e-mail stays with the administration** (2026-11-19, FE16 review, narrows K13): `PATCH /users/me` changes the first and last name only. A self-service e-mail change without confirmation would let someone claim a future user's address (Google sign-in links accounts by e-mail) or take over an account with a stolen session (password reset mails the stored address). Username, e-mail and role stay with the administration.
