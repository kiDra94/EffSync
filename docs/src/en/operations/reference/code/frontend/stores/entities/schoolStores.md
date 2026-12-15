---
description: "stores/entities/schoolStores in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/schoolStores

## Variables

### useClassStore

```ts
const useClassStore: SetupStoreDefinition<"classes", {
  assignable: Ref<{
     students: never[];
     teachers: never[];
   }, 
     | {
     students: never[];
     teachers: never[];
   }
     | {
     students: never[];
     teachers: never[];
  }>;
  catalog: Store<any, Pick<{
     add: (data) => Promise<void>;
     edit: (id, data) => Promise<void>;
     error: Ref<null, null>;
     items: Ref<never[], never[]>;
     load: () => Promise<void>;
     loading: Ref<boolean, boolean>;
     remove: (id) => Promise<void>;
     run: (work, fallback) => Promise<any>;
   }, "loading" | "error" | "items">, Pick<{
     add: (data) => Promise<void>;
     edit: (id, data) => Promise<void>;
     error: Ref<null, null>;
     items: Ref<never[], never[]>;
     load: () => Promise<void>;
     loading: Ref<boolean, boolean>;
     remove: (id) => Promise<void>;
     run: (work, fallback) => Promise<any>;
   }, never>, Pick<{
     add: (data) => Promise<void>;
     edit: (id, data) => Promise<void>;
     error: Ref<null, null>;
     items: Ref<never[], never[]>;
     load: () => Promise<void>;
     loading: Ref<boolean, boolean>;
     remove: (id) => Promise<void>;
     run: (work, fallback) => Promise<any>;
  }, "load" | "add" | "edit" | "remove" | "run">>;
  current: Ref<null, null>;
  loadAssignable: () => Promise<void>;
  open: (id) => Promise<void>;
  setStudents: (id, studentIds) => Promise<void>;
  setTeachers: (id, teacherIds) => Promise<void>;
}>;
```

Classes, with the open class's members (decision D2): the detail, the
people who can be assigned, and replacing its students or teachers.

***

### useDepartmentStore

```ts
const useDepartmentStore: SetupStoreDefinition<any, {
  add: (data) => Promise<void>;
  edit: (id, data) => Promise<void>;
  error: Ref<null, null>;
  items: Ref<never[], never[]>;
  load: () => Promise<void>;
  loading: Ref<boolean, boolean>;
  remove: (id) => Promise<void>;
  run: (work, fallback) => Promise<any>;
}>;
```

The departments, as defineCatalogStore keeps them.

***

### useRoomStore

```ts
const useRoomStore: SetupStoreDefinition<any, {
  add: (data) => Promise<void>;
  edit: (id, data) => Promise<void>;
  error: Ref<null, null>;
  items: Ref<never[], never[]>;
  load: () => Promise<void>;
  loading: Ref<boolean, boolean>;
  remove: (id) => Promise<void>;
  run: (work, fallback) => Promise<any>;
}>;
```

The rooms, as defineCatalogStore keeps them.

***

### useScheduleStore

```ts
const useScheduleStore: SetupStoreDefinition<any, {
  add: (data) => Promise<void>;
  edit: (id, data) => Promise<void>;
  error: Ref<null, null>;
  items: Ref<never[], never[]>;
  load: () => Promise<void>;
  loading: Ref<boolean, boolean>;
  remove: (id) => Promise<void>;
  run: (work, fallback) => Promise<any>;
}>;
```

The timetables, as defineCatalogStore keeps them.

***

### useSubjectStore

```ts
const useSubjectStore: SetupStoreDefinition<any, {
  add: (data) => Promise<void>;
  edit: (id, data) => Promise<void>;
  error: Ref<null, null>;
  items: Ref<never[], never[]>;
  load: () => Promise<void>;
  loading: Ref<boolean, boolean>;
  remove: (id) => Promise<void>;
  run: (work, fallback) => Promise<any>;
}>;
```

The subjects, as defineCatalogStore keeps them.
