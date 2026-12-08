<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Plus, Columns3, List, UserRoundCheck, Flag, CalendarClock } from '@lucide/vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiIconButton from '@/components/ui/UiIconButton.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSelect from '@/components/ui/UiSelect.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import UiSegmented from '@/components/ui/UiSegmented.vue';
import UiFilterChip from '@/components/ui/UiFilterChip.vue';
import StatusChip from '@/components/ui/StatusChip.vue';
import PriorityFlag from '@/components/ui/PriorityFlag.vue';
import DueChip from '@/components/ui/DueChip.vue';
import UiProgress from '@/components/ui/UiProgress.vue';
import UiToggle from '@/components/ui/UiToggle.vue';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiMenu from '@/components/ui/UiMenu.vue';
import { STATUSES } from '@/config/taskStatus';

// FE3: every base component in every state, for the comparison with the
// design-system frame 2-2. Registered only in development (router/index.js).
const { t } = useI18n();
const now = new Date(2026, 10, 17, 14, 0);
const at = (day, hour = 23, minute = 59) => new Date(2026, 10, day, hour, minute);

const swatches = [
  ['Primär', '--primary'], ['Primär hell', '--primary-subtle'], ['Hintergrund', '--bg-canvas'],
  ['Fläche', '--bg-sheet'], ['Spalte', '--bg-subtle'], ['Eingabe-Rand', '--border-input'],
  ['Text', '--text'], ['Text 2', '--text-2'], ['Gedämpft', '--text-muted'],
  ['Link', '--primary-text'], ['Logo-Grau', '--brand-gray'], ['Linie', '--border'],
];
const typeScale = [
  ['28 / 650', 'var(--fs-3xl)', 650, 'Guten Morgen, Anna'],
  ['22 / 650', 'var(--fs-2xl)', 650, 'Aufgaben'],
  ['16 / 650', 'var(--fs-lg)', 650, 'Demnächst fällig'],
  ['15 / 600', '0.9375rem', 600, 'Projekt Wetterstation (Arduino)'],
  ['14 / 400', 'var(--fs-md)', 400, 'Baut in Vierergruppen eine Wetterstation mit Arduino.'],
  ['13 / 600', 'var(--fs-sm)', 600, 'Mi, 18.11., 23:59'],
  ['12 / 500', 'var(--fs-xs)', 500, '3/5 Teilaufgaben'],
];
const spaces = [4, 8, 12, 16, 24, 32, 48];
const radii = [['20', 'var(--r-sheet)'], ['12', 'var(--r-card)'], ['10', 'var(--r-control)'], ['6', 'var(--r-chip)'], ['rund', 'var(--r-full)']];

const title = ref('Projekt Wetterstation (Arduino)');
const deadline = ref('18.11.2026');
const priority = ref(2);
const description = ref('');
const view = ref('board');
const trend = ref('week');
const mine = ref(true);
const isPrivate = ref(true);
const dialogOpen = ref(false);
const lastAction = ref('');
const menuItems = [
  { id: 'edit', label: 'Bearbeiten' },
  { id: 'template', label: 'Als Vorlage speichern' },
  { id: 'disabled', label: 'Archivieren', disabled: true },
  { id: 'delete', label: 'Löschen', danger: true },
];
</script>

<template>
  <main class="catalog">
    <header class="catalog__head">
      <img src="@/assets/logo-mark.svg" alt="" class="catalog__logo" />
      <div>
        <h1>EffSync Designsystem</h1>
        <p>Farben, Schrift, Abstände und Bausteine für alle Bildschirme. Hell und dunkel aus denselben Tokens.</p>
      </div>
    </header>

    <section>
      <h2>Farben</h2>
      <div class="swatches">
        <div v-for="[name, token] in swatches" :key="token" class="swatch">
          <i :style="{ background: `var(${token})` }"></i>
          <span>{{ name }}</span>
          <code>{{ token }}</code>
        </div>
      </div>
      <h3>Status, Fälligkeit und Priorität</h3>
      <div class="cat-row">
        <StatusChip v-for="s in STATUSES" :key="s.id" :status="s.id" />
        <DueChip :deadline="at(13, 12)" :now="now" />
        <DueChip :deadline="at(18)" :now="now" />
        <DueChip :deadline="at(20)" :now="now" />
        <PriorityFlag v-for="p in [1, 2, 3, 4]" :key="p" :priority="p" />
      </div>
    </section>

    <div class="cols2">
      <section>
        <h2>Schrift: Inter</h2>
        <div v-for="[code, size, weight, text] in typeScale" :key="code" class="type-row">
          <code>{{ code }}</code>
          <span class="num" :style="{ fontSize: size, fontWeight: weight }">{{ text }}</span>
        </div>
      </section>
      <section>
        <h2>Abstände und Ecken</h2>
        <div class="spaces">
          <div v-for="s in spaces" :key="s"><i :style="{ width: `${s}px`, height: `${s}px` }"></i>{{ s }}</div>
        </div>
        <h3>Radien: Fläche 20, Karte 12, Bedienelement 10, Chip 6</h3>
        <div class="cat-row">
          <div v-for="[label, r] in radii" :key="label" class="radius" :style="{ borderRadius: r }">{{ label }}</div>
        </div>
        <h3>Schatten</h3>
        <div class="cat-row">
          <div class="shadow" style="box-shadow: var(--shadow-1)">Karte</div>
          <div class="shadow" style="box-shadow: var(--shadow-2)">Gehoben</div>
          <div class="shadow" style="box-shadow: var(--shadow-3)">Panel</div>
        </div>
      </section>
    </div>

    <div class="cols3">
      <section>
        <h2>Buttons</h2>
        <div class="cat-row">
          <UiButton variant="primary"><template #icon><Plus /></template>Neue Aufgabe</UiButton>
          <UiButton>Abbrechen</UiButton>
        </div>
        <div class="cat-row">
          <UiButton variant="tonal">Bewerten</UiButton>
          <UiButton variant="ghost">Mehr anzeigen</UiButton>
          <UiButton variant="danger">Löschen</UiButton>
        </div>
        <div class="cat-row">
          <UiButton variant="primary" disabled>Deaktiviert</UiButton>
          <UiButton variant="primary" loading>Speichern</UiButton>
          <UiButton variant="primary" size="sm">Klein</UiButton>
          <UiIconButton label="Benachrichtigungen"><CalendarClock /></UiIconButton>
        </div>
        <div class="cat-row">
          <UiSegmented v-model="view" label="Ansicht" :options="[{ value: 'board', label: 'Board', icon: Columns3 }, { value: 'list', label: 'Liste', icon: List }]" />
          <UiSegmented v-model="trend" label="Zeitraum" :options="[{ value: 'week', label: 'Wöchentlich' }, { value: 'month', label: 'Monatlich' }]" />
        </div>
        <div class="cat-row">
          <UiFilterChip :pressed="mine" @click="mine = !mine"><template #icon><UserRoundCheck /></template>Meine Aufgaben</UiFilterChip>
          <UiFilterChip menu><template #icon><Flag /></template>Priorität</UiFilterChip>
        </div>
      </section>
      <section>
        <h2>Eingaben</h2>
        <div class="stack">
          <UiField v-slot="{ id, describedBy, invalid }" label="Titel">
            <UiInput :id="id" v-model="title" :described-by="describedBy" :invalid="invalid" />
          </UiField>
          <UiField v-slot="{ id, describedBy, invalid }" label="Fälligkeit" error="Bitte auch eine Uhrzeit angeben.">
            <UiInput :id="id" v-model="deadline" :described-by="describedBy" :invalid="invalid" />
          </UiField>
          <UiField v-slot="{ id, describedBy, invalid }" label="Priorität">
            <UiSelect :id="id" v-model="priority" :described-by="describedBy" :invalid="invalid" :options="[{ value: 1, label: 'Niedrig' }, { value: 2, label: 'Mittel' }, { value: 3, label: 'Hoch' }, { value: 4, label: 'Dringend' }]" />
          </UiField>
          <UiField v-slot="{ id, describedBy, invalid }" label="Beschreibung" help="Was ist zu tun, und was wird abgegeben?">
            <UiTextarea :id="id" v-model="description" :rows="2" :described-by="describedBy" :invalid="invalid" />
          </UiField>
          <UiToggle v-model="isPrivate" label="Private Aufgabe" />
        </div>
      </section>
      <section>
        <h2>Bausteine</h2>
        <div class="stack">
          <UiProgress :value="60" label="Fortschritt Projekt Wetterstation" />
          <UiProgress :value="100" label="Fortschritt SYP Pflichtenheft" />
          <div class="cat-row">
            <UiAvatar name="Felix Fuchs" size="sm" />
            <UiAvatar name="Julia Bauer" />
            <UiAvatar name="Anna Lehrerin" size="lg" />
          </div>
          <div class="cat-row">
            <UiMenu label="Weitere Aktionen" :items="menuItems" align="start" @select="lastAction = $event" />
            <UiMenu label="Status ändern" text="Status" :items="STATUSES.map((s) => ({ id: s.id, label: t(s.labelKey) }))" align="start" @select="lastAction = $event" />
            <span class="muted" aria-live="polite">{{ lastAction && `Gewählt: ${lastAction}` }}</span>
          </div>
          <UiButton @click="dialogOpen = true">Dialog öffnen</UiButton>
        </div>
      </section>
    </div>

    <UiPanel title="Panel mit Aktion">
      <template #actions><a href="#">Alle Aufgaben</a></template>
      <p class="muted">Panels gruppieren Inhalte auf der Fläche. Die Überschrift benennt den Abschnitt.</p>
    </UiPanel>

    <UiDialog v-model:open="dialogOpen" title="Aufgabe löschen" size="sm">
      <p>Tippe den Titel der Aufgabe, um sie zu löschen.</p>
      <UiField v-slot="{ id }" label="Titel der Aufgabe"><UiInput :id="id" model-value="" /></UiField>
      <template #footer>
        <UiButton @click="dialogOpen = false">Abbrechen</UiButton>
        <UiButton variant="danger" disabled>Löschen</UiButton>
      </template>
    </UiDialog>
  </main>
</template>

<style scoped>
.catalog { max-width: 1360px; margin: var(--sp-6) auto; padding: var(--sp-8); display: grid; gap: var(--sp-8); border-radius: var(--r-sheet); background: var(--bg-sheet); color: var(--text); }
.catalog__head { display: flex; align-items: center; gap: var(--sp-4); }
.catalog__logo { height: 40px; }
h1 { margin: 0; font-size: var(--fs-3xl); font-weight: 650; }
h2 { margin: 0 0 var(--sp-4); font-size: var(--fs-xl); font-weight: 650; }
h3 { margin: var(--sp-4) 0 var(--sp-2); font-size: var(--fs-sm); font-weight: 600; color: var(--text-muted); }
.catalog__head p, .muted { margin: 0; color: var(--text-muted); }
.cols2 { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-8); }
.cols3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-6); }
.cat-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-3); margin-bottom: var(--sp-3); }
.stack { display: grid; gap: var(--sp-4); }
.swatches { display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--sp-3); }
.swatch { overflow: hidden; border: 1px solid var(--border); border-radius: 10px; font-size: var(--fs-xs); }
.swatch i { display: block; height: 52px; }
.swatch span { display: block; padding: 6px 8px 0; font-weight: 600; }
.swatch code { display: block; padding: 0 8px 6px; color: var(--text-muted); font-size: 11px; }
.type-row { display: grid; grid-template-columns: 110px 1fr; gap: var(--sp-4); align-items: baseline; padding: 6px 0; border-bottom: 1px solid var(--border); }
.type-row code { color: var(--text-muted); font-size: var(--fs-xs); }
.spaces { display: flex; align-items: flex-end; gap: var(--sp-4); }
.spaces div { display: grid; justify-items: center; gap: 4px; font-size: var(--fs-xs); color: var(--text-muted); }
.spaces i { display: block; border: 1px dashed var(--primary-text); background: var(--primary-subtle); }
.radius { display: grid; place-items: center; width: 76px; height: 56px; border: 2px solid var(--border-strong); font-size: var(--fs-xs); font-weight: 600; color: var(--text-muted); }
.shadow { width: 110px; padding: var(--sp-4); border-radius: var(--r-card); background: var(--bg-sheet); text-align: center; }
@media (max-width: 1100px) { .cols3 { grid-template-columns: 1fr 1fr; } }
@media (max-width: 900px) {
  .catalog { margin: 0; padding: var(--sp-5) var(--sp-4); border-radius: 0; }
  .cols2, .cols3 { grid-template-columns: 1fr; }
  .swatches { grid-template-columns: repeat(3, 1fr); }
}
</style>
