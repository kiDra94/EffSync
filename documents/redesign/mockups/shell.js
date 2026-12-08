// Mockup shell: renders the sidebar, top bar and phone bottom bar, and applies ?theme=dark.
(function () {
  const params = new URLSearchParams(location.search);
  if (params.get('theme') === 'dark') document.documentElement.dataset.theme = 'dark';
  const page = document.body.dataset.page;
  const role = document.body.dataset.role || 'teacher';
  const dark = document.documentElement.dataset.theme === 'dark';
  const nav = (id, icon, label, count) =>
    `<a class="nav-item${page === id ? ' active' : ''}" href="#"${page === id ? ' aria-current="page"' : ''}><i data-lucide="${icon}"></i>${label}${count ? `<span class="count num">${count}</span>` : ''}</a>`;
  const admin = role === 'admin' ? `
      <div class="nav-label">Verwaltung</div>
      ${nav('admin', 'settings', 'Benutzer &amp; Rechte')}
      ${nav('audit', 'scroll-text', 'Audit-Log')}
      ${nav('catalog', 'library', 'Fächer, Räume, Abteilungen')}` : '';
  const sidebar = document.querySelector('[data-slot=sidebar]');
  if (sidebar) sidebar.outerHTML = `
    <nav class="sidebar" aria-label="Hauptnavigation">
      <button class="btn-new"><i data-lucide="plus"></i>Neue Aufgabe</button>
      ${nav('dashboard', 'house', 'Übersicht')}
      ${nav('tasks', 'square-check-big', 'Aufgaben', 12)}
      ${nav('calendar', 'calendar-days', 'Kalender')}
      ${nav('chat', 'messages-square', 'Chat', 3)}
      ${nav('documents', 'folder-open', 'Dokumente')}
      ${nav('notes', 'notebook-pen', 'Notizen')}
      ${nav('templates', 'copy', 'Vorlagen')}
      <div class="nav-label">Schule</div>
      ${nav('classes', 'users-round', 'Klassen')}
      ${nav('schedules', 'clock-3', 'Stundenplan')}
      ${role === 'student' ? nav('grades', 'graduation-cap', 'Noten') : ''}
      ${admin}
      <div class="spacer"></div>
    </nav>`;
  const topbar = document.querySelector('[data-slot=topbar]');
  const user = { teacher: ['AL', 'Anna Lehrerin', 'a2'], admin: ['MM', 'Max Mustermann', 'a1'], student: ['FF', 'Felix Fuchs', 'a3'] }[role];
  if (topbar) topbar.outerHTML = `
    <header class="topbar">
      <a class="brand" href="#" aria-label="EffSync Startseite"><img src="logo-mark.svg" alt=""><b>Eff<span>Sync</span></b></a>
      <div class="search" role="search">
        <i data-lucide="search"></i>
        <input type="search" placeholder="${innerWidth < 600 ? 'Suchen' : 'Aufgaben, Projekte und Personen suchen'}" aria-label="Suche">
        <kbd>/</kbd>
      </div>
      <div class="top-actions">
        <button class="icon-btn" aria-label="${dark ? 'Helles Design' : 'Dunkles Design'}" title="${dark ? 'Helles Design' : 'Dunkles Design'}"><i data-lucide="${dark ? 'sun' : 'moon'}"></i></button>
        <button class="icon-btn" aria-label="Benachrichtigungen, 4 ungelesen"><i data-lucide="bell"></i><span class="badge-count">4</span></button>
        <button class="avatar-btn" aria-label="Konto: ${user[1]}"><span class="avatar ${user[2]}">${user[0]}</span></button>
      </div>
    </header>`;
  const bb = document.querySelector('[data-slot=bottombar]');
  const b = (id, icon, label) => `<a href="#" class="${page === id ? 'active' : ''}"><span class="pill"><i data-lucide="${icon}"></i></span>${label}</a>`;
  if (bb) bb.outerHTML = `
    <nav class="bottombar" aria-label="Hauptnavigation">
      ${b('dashboard', 'house', 'Übersicht')}${b('tasks', 'square-check-big', 'Aufgaben')}${b('calendar', 'calendar-days', 'Kalender')}${b('chat', 'messages-square', 'Chat')}${b('more', 'menu', 'Mehr')}
    </nav>`;
  lucide.createIcons();
})();
