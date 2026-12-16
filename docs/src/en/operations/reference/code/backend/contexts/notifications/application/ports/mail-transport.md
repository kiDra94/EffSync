---
description: "contexts/notifications/application/ports/mail-transport in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/ports/mail-transport

## Classes

### `abstract` MailTransport

Sends e-mail (port; nodemailer in infrastructure, by environment).

#### Extended by

- [`NodemailerMailTransport`](../../infrastructure/mail-transport.md#nodemailermailtransport)

#### Constructors

##### Constructor

```ts
new MailTransport(): MailTransport;
```

###### Returns

[`MailTransport`](#abstract-mailtransport)

#### Methods

##### send()

```ts
abstract send(mail): Promise<string>;
```

The message ID; throws if the mail couldn't be sent.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `mail` | [`OutgoingMail`](#outgoingmail) |

###### Returns

`Promise`\<`string`\>

## Interfaces

### OutgoingMail

One outgoing e-mail.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-html"></a> `html` | `string` |
| <a id="property-subject"></a> `subject` | `string` |
| <a id="property-to"></a> `to` | `string` |
