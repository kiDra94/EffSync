---
description: "stores/settingsStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/settingsStore

## Variables

### useSettingsStore

```ts
const useSettingsStore: SetupStoreDefinition<"settings", {
  calendar: Ref<{
     calendar_day_start: 7;
     calendar_hide_completed: false;
     calendar_only_mine: false;
     calendar_show_lessons: true;
   }, 
     | {
     calendar_day_start: 7;
     calendar_hide_completed: false;
     calendar_only_mine: false;
     calendar_show_lessons: true;
   }
     | {
     calendar_day_start: 7;
     calendar_hide_completed: false;
     calendar_only_mine: false;
     calendar_show_lessons: true;
  }>;
  calendarSaveError: Ref<string, string>;
  ensureLoaded: () => Promise<void>;
  initLanguage: () => void;
  isDark: ComputedRef<boolean>;
  language: Ref<string, string>;
  languageSaveError: Ref<string, string>;
  load: () => Promise<void>;
  loadEmailPreferences: () => Promise<any>;
  reset: () => void;
  saveEmailPreferences: (preferences) => Promise<any>;
  saveError: Ref<string, string>;
  setCalendar: (changes) => Promise<void>;
  setLanguage: (newLanguage, __namedParameters) => Promise<void>;
  setTheme: (newTheme, __namedParameters) => Promise<void>;
  theme: Ref<string, string>;
  toggleDark: (__namedParameters) => Promise<void>;
}>;
```

The signed-in user's settings (M25): the theme, stored on the server per
user (T68, decision Q8f) instead of in this browser, and the e-mail
preferences. Views go through this store, not through the api/ layer
(decision Q19).
