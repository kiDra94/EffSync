---
description: "contexts/task-management/presentation/dto/audit-log-query.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/audit-log-query.dto

## Classes

### AuditLogQueryDto

Query of the admin audit log GET /tasks/activity (T33, decision A2).

#### Constructors

##### Constructor

```ts
new AuditLogQueryDto(): AuditLogQueryDto;
```

###### Returns

[`AuditLogQueryDto`](#auditlogquerydto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-action"></a> `action?` | `string` | - |
| <a id="property-from"></a> `from?` | `Date` | - |
| <a id="property-limit"></a> `limit?` | `number` | Entries per page, at most 100. |
| <a id="property-page"></a> `page?` | `number` | The page, from 1. |
| <a id="property-to"></a> `to?` | `Date` | - |
| <a id="property-user-id"></a> `user_id?` | `number` | - |
