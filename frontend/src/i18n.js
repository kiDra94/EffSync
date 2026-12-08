import { createI18n } from 'vue-i18n';
import de from './locales/de.json';
import en from './locales/en.json';

/**
 * #147 FE4 (decisions L1-L3): the UI in German (default and fallback) and
 * English. Texts live in locales/de.json and locales/en.json; check:i18n keeps
 * both files in step and the lint rule keeps raw text out of the templates.
 */
export const LANGUAGES = ['de', 'en'];
export const DEFAULT_LANGUAGE = 'de';

const INTL_LOCALES = { de: 'de-AT', en: 'en-GB' };

/** The Intl locale for dates and numbers in a language. */
export const intlLocale = (language) => INTL_LOCALES[language] ?? INTL_LOCALES[DEFAULT_LANGUAGE];

export const i18n = createI18n({
    legacy: false,
    locale: DEFAULT_LANGUAGE,
    fallbackLocale: DEFAULT_LANGUAGE,
    messages: { de, en },
    missingWarn: false,
    fallbackWarn: false,
});

/** Switches the UI language (an unknown one becomes German) and sets <html lang>. */
export function setLocale(language) {
    const chosen = LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
    i18n.global.locale.value = chosen;
    document.documentElement.lang = chosen;
    return chosen;
}
