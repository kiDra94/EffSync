---
description: "contexts/documents-notes/application/document-view in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/document-view

## Functions

### toDocumentView()

```ts
function toDocumentView(
   document, 
   who, 
   belongsToStudent
): object;
```

The document as the UI shows it: without the blob and the shares, with
uploader, grader, linked tasks and what the requester may do. The use
cases return it (M19: application, not infrastructure, because they
return the mapped view).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `object` & `object` |
| `who` | [`Requester`](../domain/document-access.md#requester) |
| `belongsToStudent` | `boolean` |

#### Returns

`object`

| Name | Type | Default value |
| ------ | ------ | ------ |
| `graded_by_user` | \| \{ `firstname`: `string`; `lastname`: `string`; `user_id`: `number`; `username`: `string`; \} \| `null` | - |
| `grader` | \| \{ `firstname`: `string`; `full_name`: `string`; `lastname`: `string`; `role`: `string` \| `null`; `user_id`: `number`; `username`: `string`; \} \| `null` | - |
| `is_gradeable` | `boolean` | `belongsToStudent` |
| `linked_task_ids` | `number`[] | `linkedTaskIds` |
| `permissions` | `object` | - |
| `permissions.can_delete` | `boolean` | - |
| `permissions.can_download` | `boolean` | `true` |
| `permissions.can_edit` | `boolean` | - |
| `permissions.can_grade` | `boolean` | - |
| `permissions.can_resubmit` | `boolean` | - |
| `permissions.can_view` | `boolean` | `true` |
| `primary_task_id` | `number` | - |
| `task_documents` | `object`[] | - |
| `uploader` | \| \{ `firstname`: `string`; `full_name`: `string`; `lastname`: `string`; `role`: `string` \| `null`; `user_id`: `number`; `username`: `string`; \} \| `null` | - |
| `users` | \| \{ `firstname`: `string`; `lastname`: `string`; `students`: \| \{ `student_id`: `number`; \} \| `null`; `user_id`: `number`; `user_roles`: (`object` & `object`)[]; `username`: `string`; \} \| `null` | - |
