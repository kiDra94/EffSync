---
description: "api/taskComments in EffSync's frontend code: its exports and their doc comments."
---

# api/taskComments

## Variables

### taskCommentsApi

```ts
const taskCommentsApi: object;
```

A task's comments (`@mentions` are mailed) and the teachers' grading remarks
(T09, T74, decision Q16, M27)

#### Type Declaration

| Name | Type |
| ------ | ------ |
| <a id="property-createcomment"></a> `createComment()` | (`taskId`, `content`) => `Promise`\<`AxiosResponse`\<`any`, \{ `content`: `any`; \}, \{ \}, `any`\>\> |
| <a id="property-creategraderemark"></a> `createGradeRemark()` | (`taskId`, `text`) => `Promise`\<`AxiosResponse`\<`any`, \{ `text`: `any`; \}, \{ \}, `any`\>\> |
| <a id="property-getcomments"></a> `getComments()` | (`taskId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| <a id="property-getgraderemarks"></a> `getGradeRemarks()` | (`taskId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
