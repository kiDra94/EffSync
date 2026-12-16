---
description: "contexts/documents-notes/presentation/dto/allow-resubmit.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/presentation/dto/allow-resubmit.dto

## Classes

### AllowResubmitDto

Body of PATCH /api/documents/\{id\}/allow-resubmit: the student may hand in
again.

#### Constructors

##### Constructor

```ts
new AllowResubmitDto(): AllowResubmitDto;
```

###### Returns

[`AllowResubmitDto`](#allowresubmitdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-new-deadline"></a> `new_deadline?` | `string` | the new deadline (ISO date); without it the deadline stays |
