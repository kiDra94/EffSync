// Board mockup data (demo content, not real school data) and renderer.
const P = { low: ['low', 'Niedrig'], mid: ['mid', 'Mittel'], high: ['high', 'Hoch'], urgent: ['urgent', 'Dringend'] };
const cols = [
  { id: 'todo', name: 'Offen', cls: 'st-todo', cards: [
    { t: 'Erörterung: Social Media in der Schule', due: 'Mo, 23.11., 08:00', chip: ['st-soon', 'clock-alert', 'in 6 Tagen'], prio: 'mid', sub: [0, 3], tags: ['Deutsch', '4AHIF'], m: [['FF','a3'],['JB','a6'],['LG','a5']], c: 2, f: 0 },
    { t: 'DBI: ER-Diagramm Bibliothek', due: 'Do, 26.11., 23:59', prio: 'low', sub: [0, 4], tags: ['DBI'], m: [['DW','a4'],['LG','a5']], c: 0, f: 1 },
    { t: 'Englisch: Präsentation vorbereiten', due: 'Fr, 04.12., 10:00', prio: 'mid', tags: ['Englisch'], m: [['MH','a1']], c: 1, f: 0 },
  ]},
  { id: 'progress', name: 'In Arbeit', cls: 'st-progress', cards: [
    { t: 'Projekt Wetterstation (Arduino)', due: 'Mi, 18.11., 23:59', chip: ['st-overdue', 'triangle-alert', 'morgen fällig'], prio: 'urgent', sub: [3, 5], tags: ['NVS', 'Projekt'], m: [['FF','a3'],['LW','a4'],['JB','a6'],['PS','a5']], c: 7, f: 3, open: true },
    { t: 'POS: Unit-Tests für den TaskService', due: 'Fr, 20.11., 23:59', chip: ['st-soon', 'clock-alert', 'in 3 Tagen'], prio: 'high', sub: [2, 6], tags: ['POS'], m: [['DW','a4'],['FF','a3']], c: 4, f: 2 },
    { t: 'Mathe Hausübung 7: Integralrechnung', due: 'Di, 24.11., 08:00', prio: 'mid', tags: ['AM'], m: [['LG','a5']], c: 0, f: 0 },
  ]},
  { id: 'review', name: 'In Prüfung', cls: 'st-review', cards: [
    { t: 'SYP: Pflichtenheft Diplomarbeit', due: 'Fr, 13.11., 12:00', chip: ['st-overdue', 'triangle-alert', 'Überfällig seit 4 Tagen'], prio: 'high', sub: [4, 4], tags: ['SYP', 'Diplomarbeit'], m: [['FF','a3'],['MH','a1']], c: 5, f: 4 },
    { t: 'Laborprotokoll Messtechnik', due: 'Mo, 16.11., 23:59', prio: 'mid', tags: ['NVS'], m: [['PS','a5']], c: 1, f: 1 },
  ]},
  { id: 'hold', name: 'Pausiert', cls: 'st-hold', cards: [
    { t: 'Schulball: Plakat gestalten', due: 'Kein Termin', prio: 'low', tags: ['Privat'], m: [['AL','a2']], c: 0, f: 0, priv: true },
  ]},
  { id: 'done', name: 'Erledigt', cls: 'st-done', cards: [
    { t: 'Referat: Netzwerktopologien', due: 'Fr, 06.11.', prio: 'mid', sub: [3, 3], tags: ['NVS'], m: [['JB','a6'],['DW','a4']], c: 3, f: 2, done: true },
    { t: 'Lernzielkontrolle SQL', due: 'Mo, 02.11.', prio: 'high', tags: ['DBI'], m: [['LG','a5']], c: 0, f: 1, done: true },
  ]},
];
function card(k) {
  const pr = P[k.prio];
  const sub = k.sub ? `<div class="t-sub"><div class="row"><span class="num">${k.sub[0]}/${k.sub[1]} Teilaufgaben</span><span class="num">${Math.round(k.sub[0] / k.sub[1] * 100)} %</span></div><div class="bar${k.sub[0] === k.sub[1] ? ' done' : ''}"><i style="width:${k.sub[0] / k.sub[1] * 100}%"></i></div></div>` : '';
  return `<article class="tcard${k.done ? ' done' : ''}" tabindex="0" aria-label="${k.t}">
    <div class="t-top"><span class="prio ${pr[0]}"><i data-lucide="flag"></i>${pr[1]}</span>${k.priv ? '<span class="chip st-todo"><i data-lucide="lock"></i>Privat</span>' : ''}<button class="icon-btn more" style="width:28px;height:28px" aria-label="Status ändern oder weitere Aktionen"><i data-lucide="ellipsis"></i></button></div>
    <h3>${k.t}</h3>
    <div class="due"><i data-lucide="${k.done ? 'circle-check' : 'calendar-clock'}"></i><span class="num">${k.due}</span></div>
    ${k.chip ? `<span class="chip urg ${k.chip[0]}"><i data-lucide="${k.chip[1]}"></i>${k.chip[2]}</span>` : ''}
    ${sub}
    ${k.tags ? `<div class="tags">${k.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
    <div class="t-foot">${k.c ? `<span><i data-lucide="message-square" class="ic-sm"></i>${k.c}</span>` : ''}${k.f ? `<span><i data-lucide="paperclip" class="ic-sm"></i>${k.f}</span>` : ''}<div class="avatar-stack">${k.m.map(a => `<span class="avatar sm ${a[1]}" title="${a[0]}">${a[0]}</span>`).join('')}</div></div>
  </article>`;
}
function renderBoard(el, opts = {}) {
  el.innerHTML = cols.map(c => `
    <section class="col" id="col-${c.id}" aria-label="${c.name}, ${c.cards.length} Aufgaben">
      <div class="col-head"><span class="chip ${c.cls}">${c.name}</span><span class="n num">${c.cards.length}</span><button class="icon-btn add" aria-label="Aufgabe in ${c.name} anlegen"><i data-lucide="plus"></i></button></div>
      ${c.cards.map((k, i) => (opts.dragDemo && c.id === 'review' && i === 0 ? '<div class="drop-hint">Hier ablegen</div>' : '') + card(k)).join('')}
      ${c.id === 'todo' ? '<a class="col-add" href="#"><i data-lucide="plus"></i>Aufgabe hinzufügen</a>' : ''}
    </section>`).join('');
}
