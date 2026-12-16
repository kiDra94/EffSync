---
description: "contexts/task-management/presentation/dto/comment.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/comment.dto

## Classes

### CommentDto

Body of POST/PATCH /tasks/:id/comments (decision Q16).

#### Constructors

##### Constructor

```ts
new CommentDto(): CommentDto;
```

###### Returns

[`CommentDto`](#commentdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-content"></a> `content` | `string` | The comment's text; `@username` mentions a member. |
