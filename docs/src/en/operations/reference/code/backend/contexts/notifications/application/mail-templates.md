---
description: "contexts/notifications/application/mail-templates in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/mail-templates

## Functions

### generateAccountExistsHtml()

```ts
function generateAccountExistsHtml(loginLink, resetLink): string;
```

#174 SR10: someone registered with an address that has an account.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `loginLink` | `string` |
| `resetLink` | `string` |

#### Returns

`string`

***

### generateCommentEmailHtml()

```ts
function generateCommentEmailHtml(
   commenterName, 
   taskTitle, 
   commentExcerpt
): string;
```

The mail for a new comment (#161), in the style of the mention mail.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `commenterName` | `string` |
| `taskTitle` | `string` |
| `commentExcerpt` | `string` |

#### Returns

`string`

***

### generateDeadlineEmailHtml()

```ts
function generateDeadlineEmailHtml(
   taskTitle, 
   deadline, 
   daysUntilDeadline
): string;
```

The deadline reminder (T46).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskTitle` | `string` |
| `deadline` | `Date` |
| `daysUntilDeadline` | `number` |

#### Returns

`string`

***

### generateDigestEmailHtml()

```ts
function generateDigestEmailHtml(
   period, 
   sections, 
   total
): string;
```

The digest (#161, P4): the unread notifications, grouped like the bell.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `period` | `"daily"` \| `"weekly"` |
| `sections` | [`DigestSection`](../domain/digest.md#digestsection)[] |
| `total` | `number` |

#### Returns

`string`

***

### generateEmailConfirmationHtml()

```ts
function generateEmailConfirmationHtml(link): string;
```

#174 SR10: the link that confirms a registered address.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | `string` |

#### Returns

`string`

***

### generateMentionEmailHtml()

```ts
function generateMentionEmailHtml(
   mentionerName, 
   taskTitle, 
   commentExcerpt
): string;
```

The `@mention` mail (T09).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `mentionerName` | `string` |
| `taskTitle` | `string` |
| `commentExcerpt` | `string` |

#### Returns

`string`

***

### generatePasswordResetEmailHtml()

```ts
function generatePasswordResetEmailHtml(link): string;
```

The password-reset mail (T52, M13).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | `string` |

#### Returns

`string`
