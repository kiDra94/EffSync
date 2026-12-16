---
description: "contexts/notifications/presentation/email-preferences.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/presentation/email-preferences.controller

## Classes

### EmailPreferencesController

The current user's e-mail preferences (T46), in the same envelope as before M23.

#### Constructors

##### Constructor

```ts
new EmailPreferencesController(preferences): EmailPreferencesController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `preferences` | [`EmailPreferencesService`](../application/email-preferences.service.md#emailpreferencesservice) |

###### Returns

[`EmailPreferencesController`](#emailpreferencescontroller)

#### Methods

##### getPreferences()

```ts
getPreferences(req): Promise<{
  data: {
  };
  message: string;
  statusCode: HttpStatus;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `data`: \{
  \};
  `message`: `string`;
  `statusCode`: `HttpStatus`;
\}\>

##### updatePreferences()

```ts
updatePreferences(req, dto): Promise<{
  data: {
  };
  message: string;
  statusCode: HttpStatus;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |
| `dto` | [`EmailPreferencesDto`](dto/email-preferences.dto.md#emailpreferencesdto) |

###### Returns

`Promise`\<\{
  `data`: \{
  \};
  `message`: `string`;
  `statusCode`: `HttpStatus`;
\}\>
