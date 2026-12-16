---
description: "contexts/notifications/presentation/dto/email-preferences.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/presentation/dto/email-preferences.dto

## Classes

### EmailPreferencesDto

The e-mail preferences a user changes (T46).

#### Constructors

##### Constructor

```ts
new EmailPreferencesDto(): EmailPreferencesDto;
```

###### Returns

[`EmailPreferencesDto`](#emailpreferencesdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-digest-frequency"></a> `digest_frequency?` | `"daily"` \| `"weekly"` | - |
| <a id="property-email-digest"></a> `email_digest?` | `boolean` | - |
| <a id="property-email-on-comment"></a> `email_on_comment?` | `boolean` | - |
| <a id="property-email-on-deadline"></a> `email_on_deadline?` | `boolean` | A reminder mail before a deadline of the user's tasks; on by default. |
| <a id="property-email-on-mention"></a> `email_on_mention?` | `boolean` | A mail when someone mentions the user with @username. |
