---
description: "stores/searchStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/searchStore

## Variables

### useSearchStore

```ts
const useSearchStore: SetupStoreDefinition<"search", {
  clear: () => void;
  ensureLoaded: () => Promise<void>;
  groups: ComputedRef<(
     | {
     items: object[] | object[];
     key: string;
     labelKey: string;
     more: number;
   }
     | {
     items: object[] | object[];
     key: string;
     labelKey: string;
     more: number;
  })[]>;
  query: Ref<string, string>;
  reset: () => void;
  targetOf: (result) => Promise<
     | {
     name: string;
     params?: undefined;
     query: {
        room: any;
     };
   }
     | {
     name: string;
     params: {
        id: any;
     };
     query?: undefined;
   }
     | {
     name: string;
     params?: undefined;
     query?: undefined;
  }>;
}>;
```

The global search (T42, FA-52: tasks, projects and users; T43, FA-53:
grouped by category; M26). A project is a top-level task (decision Q2),
the other matching tasks stay under "Aufgaben".
