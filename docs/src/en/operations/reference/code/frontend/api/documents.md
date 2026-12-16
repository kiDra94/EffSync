---
description: "api/documents in EffSync's frontend code: its exports and their doc comments."
---

# api/documents

## Functions

### deleteDocument()

```ts
function deleteDocument(document_id): Promise<any>;
```

Deletes the document.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchDocument()

```ts
function fetchDocument(document_id): Promise<any>;
```

#147 FE12: one document's data (name, size), e.g. for a chat attachment's card.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchDocumentBinary()

```ts
function fetchDocumentBinary(document_id): Promise<AxiosResponse<any, any, {
}, any>>;
```

The file itself, as a blob response.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document_id` | `any` |

#### Returns

`Promise`\<`AxiosResponse`\<`any`, `any`, \{
\}, `any`\>\>

***

### fetchDocuments()

```ts
function fetchDocuments(__namedParameters?): Promise<any[]>;
```

The visible documents; with a task id only that task's (#153 FG2, GET /documents?task_id=).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters?` | \{ \} |

#### Returns

`Promise`\<`any`[]\>

***

### fetchMyGrades()

```ts
function fetchMyGrades(): Promise<any[]>;
```

grade overview for GradesView, GOALS.md M27 (UC-13)

#### Returns

`Promise`\<`any`[]\>

***

### gradeDocument()

```ts
function gradeDocument(document_id, payload): Promise<any>;
```

Grades a submission: the grade and the feedback.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document_id` | `any` |
| `payload` | `any` |

#### Returns

`Promise`\<`any`\>

***

### renameDocument()

```ts
function renameDocument(document_id, name): Promise<any>;
```

Gives the document a new file name.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document_id` | `any` |
| `name` | `any` |

#### Returns

`Promise`\<`any`\>

***

### uploadDocument()

```ts
function uploadDocument(file, taskId): Promise<any>;
```

Uploads a file, handed in for the task when a task id is given.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `file` | `any` |
| `taskId` | `any` |

#### Returns

`Promise`\<`any`\>
