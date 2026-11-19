import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { settingsApi } from '@/api/settings';
import { emailPreferencesService } from '@/api/emailPreferences';
import { LANGUAGES, DEFAULT_LANGUAGE, setLocale } from '@/i18n';

const DEFAULT_THEME = 'light';
// #147 FE16 (decision K15): the calendar's settings and their defaults
const CALENDAR_DEFAULTS = Object.freeze({
    calendar_hide_completed: false,
    calendar_only_mine: false,
    calendar_show_lessons: true,
    calendar_day_start: 7,
});
const calendarPart = (data) =>
    Object.fromEntries(
        Object.keys(CALENDAR_DEFAULTS)
            .filter((key) => data?.[key] !== undefined && data[key] !== null)
            .map((key) => [key, data[key]]),
    );
const THEMES = ['light', 'dark', 'system'];
// where the theme lived before M25: LayoutView ('theme') and the settings ('darkMode')
const LEGACY_KEYS = ['darkMode', 'theme'];

// #147 FE4 (decision L2): this browser's last language, used before login only
// (a per-browser UI convenience, decision D1); after login the server's wins
const LANGUAGE_KEY = 'language';

function readBrowserLanguage() {
    try {
        const stored = localStorage.getItem(LANGUAGE_KEY);
        return LANGUAGES.includes(stored) ? stored : null;
    } catch {
        return null;
    }
}

function rememberBrowserLanguage(language) {
    try {
        localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
        // private mode: the choice lasts for this page only
    }
}

/** This browser's theme from before M25, once, and gone afterwards. */
function takeLegacyTheme() {
    try {
        const found = LEGACY_KEYS.map((key) => localStorage.getItem(key)).find((value) => THEMES.includes(value));
        LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
        return found ?? null;
    } catch {
        return null;
    }
}

/**
 * The signed-in user's settings (M25): the theme, stored on the server per
 * user (T68, decision Q8f) instead of in this browser, and the e-mail
 * preferences. Views go through this store, not through the api/ layer
 * (decision Q19).
 */
export const useSettingsStore = defineStore('settings', () => {
    const theme = ref(DEFAULT_THEME);
    const language = ref(DEFAULT_LANGUAGE);
    // a message key (translated where it is shown), apart from the theme's error
    const languageSaveError = ref('');
    let languageChangesSinceLoad = 0;
    // the language the server holds, to go back to when a save fails
    let savedLanguage = DEFAULT_LANGUAGE;
    // the language picked in this browser before login, if any
    let browserChoice = null;
    // only the newest switch may decide what a failed save goes back to
    let languageSaveSeq = 0;
    const saveError = ref('');
    const calendar = ref({ ...CALENDAR_DEFAULTS });
    // a message key, shown in the calendar settings
    const calendarSaveError = ref('');
    // per setting, how often it was switched: a load or a failed save only
    // writes a setting nobody switched since (FE16 review)
    const calendarVersions = {};
    const versionOf = (key) => calendarVersions[key] ?? 0;
    // the device's preference, for the theme "system"
    const systemDark = ref(false);
    let watchingSystem = false;
    let loaded = false;
    // a pick made while a load is on its way wins over the load's answer
    let changesSinceLoad = 0;

    const isDark = computed(() =>
        theme.value === 'dark' || (theme.value === 'system' && systemDark.value),
    );

    function apply() {
        // #147 (FE3, T131): the design tokens switch through data-theme on
        // <html>; the body class serves the old screens until FE17 removes it
        document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light';
        // Bootstrap switches its own parts (select chevrons, close icons) with it
        document.documentElement.dataset.bsTheme = isDark.value ? 'dark' : 'light';
        document.body.classList.toggle('dark-mode', isDark.value);
    }

    function watchSystem() {
        if (watchingSystem || typeof window.matchMedia !== 'function') return;
        watchingSystem = true;
        const query = window.matchMedia('(prefers-color-scheme: dark)');
        systemDark.value = query.matches;
        query.addEventListener('change', () => {
            systemDark.value = query.matches;
            // after a logout the theme is light again, so this keeps it light
            apply();
        });
    }

    /** The user's theme from the server, at login (and after a reload). */
    async function load() {
        watchSystem();
        loaded = true;
        const changesBefore = changesSinceLoad;
        const languageChangesBefore = languageChangesSinceLoad;
        const calendarBefore = { ...calendarVersions };
        let stored = null;
        let storedLanguage = null;
        let reached = false;
        try {
            const { data } = await settingsApi.getSettings();
            reached = true;
            stored = data?.theme ?? DEFAULT_THEME;
            storedLanguage = LANGUAGES.includes(data?.language) ? data.language : null;
            const storedCalendar = { ...CALENDAR_DEFAULTS, ...calendarPart(data) };
            const untouched = Object.keys(storedCalendar).filter((key) => versionOf(key) === (calendarBefore[key] ?? 0));
            calendar.value = { ...calendar.value, ...Object.fromEntries(untouched.map((key) => [key, storedCalendar[key]])) };
        } catch (error) {
            console.error('Fehler beim Laden der Einstellungen:', error);
        }
        // the server's language wins over this browser's, unless the user
        // switched while the settings were loading; a user who never chose
        // keeps the language picked before login, which is then stored
        if (reached && languageChangesSinceLoad === languageChangesBefore) {
            if (storedLanguage) {
                savedLanguage = storedLanguage;
                language.value = storedLanguage;
                applyLanguage();
            } else if (browserChoice) {
                await setLanguage(browserChoice);
            }
        }
        if (changesSinceLoad !== changesBefore) return;
        if (stored !== null) theme.value = stored;
        apply();
        // the choice this browser kept before M25 goes to the server once,
        // unless the user already chose there
        const legacy = takeLegacyTheme();
        if (legacy && stored === DEFAULT_THEME && legacy !== DEFAULT_THEME) {
            await setTheme(legacy);
        }
    }

    /** Loads unless this session did already (the layout after a reload). */
    function ensureLoaded() {
        return loaded ? Promise.resolve() : load();
    }

    /**
     * Shows the theme at once and stores it for all of the user's devices;
     * if that fails, the previous theme comes back with a message. Before
     * login (save: false, #147 FE6) it only switches the page.
     */
    async function setTheme(newTheme, { save = true } = {}) {
        watchSystem();
        // a switch before login (not saved) doesn't outrank the user's theme
        if (save) changesSinceLoad++;
        const previous = theme.value;
        saveError.value = '';
        theme.value = newTheme;
        apply();
        if (!save) return;
        try {
            await settingsApi.updateSettings({ theme: newTheme });
        } catch (error) {
            console.error('Fehler beim Speichern des Themes:', error);
            theme.value = previous;
            apply();
            saveError.value = 'settings.themeSaveError';
        }
    }

    /**
     * #147 FE16 (decision K15): shows a calendar setting at once and stores
     * it on the server; if that fails, the previous value comes back.
     */
    async function setCalendar(changes) {
        const keys = Object.keys(changes);
        const previous = Object.fromEntries(keys.map((key) => [key, calendar.value[key]]));
        const versions = Object.fromEntries(keys.map((key) => [key, (calendarVersions[key] = versionOf(key) + 1)]));
        calendarSaveError.value = '';
        calendar.value = { ...calendar.value, ...changes };
        try {
            await settingsApi.updateSettings(changes);
        } catch (error) {
            console.error('Fehler beim Speichern der Kalender-Einstellungen:', error);
            // only what this save changed, and only if nothing changed it since
            const back = keys.filter((key) => versionOf(key) === versions[key]);
            calendar.value = { ...calendar.value, ...Object.fromEntries(back.map((key) => [key, previous[key]])) };
            calendarSaveError.value = 'settings.calendar.saveError';
        }
    }

    function applyLanguage() {
        setLocale(language.value);
        rememberBrowserLanguage(language.value);
    }

    /** At startup: this browser's last language until the user's arrives. */
    function initLanguage() {
        browserChoice = readBrowserLanguage();
        language.value = browserChoice ?? DEFAULT_LANGUAGE;
        applyLanguage();
    }

    /**
     * Shows the language at once and, when signed in (save), stores it for
     * all of the user's devices; if that fails, the previous one comes back.
     */
    async function setLanguage(newLanguage, { save = true } = {}) {
        if (!LANGUAGES.includes(newLanguage)) return;
        languageChangesSinceLoad++;
        const seq = ++languageSaveSeq;
        languageSaveError.value = '';
        language.value = newLanguage;
        browserChoice = newLanguage;
        applyLanguage();
        if (!save) return;
        try {
            await settingsApi.updateSettings({ language: newLanguage });
            if (seq === languageSaveSeq) savedLanguage = newLanguage;
        } catch (error) {
            console.error('Fehler beim Speichern der Sprache:', error);
            // a newer switch has its own save; this failure no longer counts
            if (seq !== languageSaveSeq) return;
            language.value = savedLanguage;
            applyLanguage();
            languageSaveError.value = 'language.saveError';
        }
    }

    function toggleDark({ save = true } = {}) {
        return setTheme(isDark.value ? 'light' : 'dark', { save });
    }

    /**
     * At logout: the next user in this browser starts with the default theme.
     * The language stays: it is this browser's last choice, which applies
     * before login (decision L2).
     */
    function reset() {
        loaded = false;
        changesSinceLoad++;
        theme.value = DEFAULT_THEME;
        saveError.value = '';
        calendar.value = { ...CALENDAR_DEFAULTS };
        calendarSaveError.value = '';
        apply();
    }

    function loadEmailPreferences() {
        return emailPreferencesService.getPreferences();
    }

    function saveEmailPreferences(preferences) {
        return emailPreferencesService.updatePreferences(preferences);
    }

    return {
        theme,
        language,
        languageSaveError,
        initLanguage,
        setLanguage,
        isDark,
        saveError,
        load,
        ensureLoaded,
        setTheme,
        toggleDark,
        calendar,
        calendarSaveError,
        setCalendar,
        reset,
        loadEmailPreferences,
        saveEmailPreferences,
    };
});
