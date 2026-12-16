---
description: "contexts/notifications/application/email-preferences.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/email-preferences.service

## Classes

### EmailPreferencesService

A user's e-mail preferences (T46); created with the schema's defaults
(all mails on, no digest, daily) on the first read.

#### Constructors

##### Constructor

```ts
new EmailPreferencesService(preferences): EmailPreferencesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `preferences` | [`EmailPreferenceRepository`](ports/email.repository.md#abstract-emailpreferencerepository) |

###### Returns

[`EmailPreferencesService`](#emailpreferencesservice)

#### Methods

##### get()

```ts
get(userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### update()

```ts
update(userId, changes): Promise<{
}>;
```

#161 (review CM2): switching the digest on starts it fresh, so the first
one covers one day or one week, not the whole time it was off.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | [`EmailPreferenceChanges`](ports/notification-records.md#emailpreferencechanges) |

###### Returns

`Promise`\<\{
\}\>
