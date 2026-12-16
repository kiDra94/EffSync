/** The themes a user can choose (T67, T68): light, dark or the device's. */
export const THEMES = ["light", "dark", "system"] as const;
/** One of THEMES. */
export type Theme = (typeof THEMES)[number];

/** Light until the user chooses (the look before M25). */
export const DEFAULT_THEME: Theme = "light";

/** The UI languages (#147 FE4, decision L2): German and English. */
export const LANGUAGES = ["de", "en"] as const;
/** One of LANGUAGES. */
export type Language = (typeof LANGUAGES)[number];

/**
 * The settings the API answers. The language is null until the user chooses;
 * the frontend then shows German, or the language picked before login, and
 * stores that one (decision L2).
 */
export interface UserSettings {
  theme: Theme;
  language: Language | null;
  // #147 FE16 (decision K15): the calendar's settings
  calendar_hide_completed: boolean;
  calendar_only_mine: boolean;
  calendar_show_lessons: boolean;
  calendar_day_start: number;
}

/** The calendar's defaults: everything shown, the grid from 07:00 (K15). */
export const CALENDAR_DEFAULTS = {
  calendar_hide_completed: false,
  calendar_only_mine: false,
  calendar_show_lessons: true,
  calendar_day_start: 7,
} as const;

/** The time grid starts at the latest at noon. */
export const LATEST_DAY_START = 12;
