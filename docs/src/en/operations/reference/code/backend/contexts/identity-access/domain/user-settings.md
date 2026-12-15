---
description: "contexts/identity-access/domain/user-settings in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/domain/user-settings

## Interfaces

### UserSettings

The settings the API answers. The language is null until the user chooses;
the frontend then shows German, or the language picked before login, and
stores that one (decision L2).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-calendar-day-start"></a> `calendar_day_start` | `number` |
| <a id="property-calendar-hide-completed"></a> `calendar_hide_completed` | `boolean` |
| <a id="property-calendar-only-mine"></a> `calendar_only_mine` | `boolean` |
| <a id="property-calendar-show-lessons"></a> `calendar_show_lessons` | `boolean` |
| <a id="property-language"></a> `language` | `"de"` \| `"en"` \| `null` |
| <a id="property-theme"></a> `theme` | `"light"` \| `"dark"` \| `"system"` |

## Type Aliases

### Language

```ts
type Language = typeof LANGUAGES[number];
```

One of LANGUAGES.

***

### Theme

```ts
type Theme = typeof THEMES[number];
```

One of THEMES.

## Variables

### CALENDAR\_DEFAULTS

```ts
const CALENDAR_DEFAULTS: object;
```

The calendar's defaults: everything shown, the grid from 07:00 (K15).

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-calendar-day-start-1"></a> `calendar_day_start` | `7` | `7` |
| <a id="property-calendar-hide-completed-1"></a> `calendar_hide_completed` | `false` | `false` |
| <a id="property-calendar-only-mine-1"></a> `calendar_only_mine` | `false` | `false` |
| <a id="property-calendar-show-lessons-1"></a> `calendar_show_lessons` | `true` | `true` |

***

### DEFAULT\_THEME

```ts
const DEFAULT_THEME: Theme = "light";
```

Light until the user chooses (the look before M25).

***

### LANGUAGES

```ts
const LANGUAGES: readonly ["de", "en"];
```

The UI languages (#147 FE4, decision L2): German and English.

***

### LATEST\_DAY\_START

```ts
const LATEST_DAY_START: 12 = 12;
```

The time grid starts at the latest at noon.

***

### THEMES

```ts
const THEMES: readonly ["light", "dark", "system"];
```

The themes a user can choose (T67, T68): light, dark or the device's.
