---
description: "contexts/communication/communication.module in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/communication.module

## Classes

### CommunicationModule

communication (GOALS.md M20): chat rooms, memberships, messages and their
socket events. RealtimePublisher and the channel registry come from the
shared realtime transport, Notifier from the notifications port binding,
the account deletion registry from identity-access, and DocumentAccessService
for the attachments (#147 FE12, K12) from documents-notes (all global).

#### Constructors

##### Constructor

```ts
new CommunicationModule(): CommunicationModule;
```

###### Returns

[`CommunicationModule`](#communicationmodule)
