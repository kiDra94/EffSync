---
description: "contexts/identity-access/presentation/dto/update-user-settings.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/update-user-settings.dto

## Classes

### UpdateUserSettingsDto

PATCH /users/me/settings (T68, decision Q8f, M25; language: #147 FE4, decision L2).

#### Constructors

##### Constructor

```ts
new UpdateUserSettingsDto(): UpdateUserSettingsDto;
```

###### Returns

[`UpdateUserSettingsDto`](#updateusersettingsdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-calendar-day-start"></a> `calendar_day_start?` | `number` | The hour the calendar's day view starts at, 0–12. |
| <a id="property-calendar-hide-completed"></a> `calendar_hide_completed?` | `boolean` | The calendar leaves out completed tasks. |
| <a id="property-calendar-only-mine"></a> `calendar_only_mine?` | `boolean` | The calendar shows only the user's own tasks. |
| <a id="property-calendar-show-lessons"></a> `calendar_show_lessons?` | `boolean` | The calendar shows the timetable's lessons. |
| <a id="property-language"></a> `language?` | `"de"` \| `"en"` | The language of the app and of the mails. |
| <a id="property-theme"></a> `theme?` | `"light"` \| `"dark"` \| `"system"` | The look: light, dark, or as the device is set. |
