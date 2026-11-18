/** The themes a user can choose (T67, T68): light, dark or the device's. */
export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

/** Light until the user chooses (the look before M25). */
export const DEFAULT_THEME: Theme = "light";

/** The UI languages (#147 FE4, decision L2): German and English. */
export const LANGUAGES = ["de", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

/**
 * The settings the API answers. The language is null until the user chooses;
 * the frontend then shows German, or the language picked before login, and
 * stores that one (decision L2).
 */
export interface UserSettings {
  theme: Theme;
  language: Language | null;
}
