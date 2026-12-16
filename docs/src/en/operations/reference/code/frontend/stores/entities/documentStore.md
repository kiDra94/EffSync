---
description: "stores/entities/documentStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/documentStore

## Variables

### useDocumentStore

```ts
const useDocumentStore: SetupStoreDefinition<"document", {
  deleteDocument: (documentId) => Promise<any>;
  fetchDocument: (documentId) => Promise<any>;
  fetchDocumentBinary: (documentId) => Promise<AxiosResponse<any, any, {
  }, any>>;
  fetchDocuments: (...args) => Promise<any[]>;
  fetchMyGrades: () => Promise<any[]>;
  gradeDocument: (documentId, payload) => Promise<any>;
  renameDocument: (documentId, name) => Promise<any>;
  uploadDocument: (file, taskId) => Promise<any>;
}>;
```

Documents and grades (M25, decision Q19): the document view, the grades
view and the grading dialog reach the api/ layer through this store.
