---
description: "contexts/notifications/infrastructure/mail-transport in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/infrastructure/mail-transport

## Classes

### NodemailerMailTransport

The MailTransport port on nodemailer, from the sender EMAIL_FROM.

#### Extends

- [`MailTransport`](../application/ports/mail-transport.md#abstract-mailtransport)

#### Constructors

##### Constructor

```ts
new NodemailerMailTransport(transporter?): NodemailerMailTransport;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `transporter?` | `Transporter` |

###### Returns

[`NodemailerMailTransport`](#nodemailermailtransport)

###### Overrides

[`MailTransport`](../application/ports/mail-transport.md#abstract-mailtransport).[`constructor`](../application/ports/mail-transport.md#constructor)

#### Methods

##### send()

```ts
send(__namedParameters): Promise<string>;
```

The message ID; throws if the mail couldn't be sent.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`OutgoingMail`](../application/ports/mail-transport.md#outgoingmail) |

###### Returns

`Promise`\<`string`\>

###### Overrides

[`MailTransport`](../application/ports/mail-transport.md#abstract-mailtransport).[`send`](../application/ports/mail-transport.md#send)

## Functions

### createMailTransport()

```ts
function createMailTransport(): Transporter;
```

Production: SMTP from the SMTP_* variables. Tests (NODE_ENV=test): the
outbox in MAIL_OUTBOX_DIR, or nodemailer's JSON transport without one.
Development: a local mail catcher such as Mailpit when DEV_SMTP_HOST is set
(#161 P7, plain SMTP without a login), else Ethereal Email, which never
delivers. DEV_SMTP_* is separate from SMTP_*, so a .env with the production
values doesn't send real mails from development.

#### Returns

`Transporter`
