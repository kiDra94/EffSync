---
description: "stores/helpStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/helpStore

## Variables

### useHelpStore

```ts
const useHelpStore: SetupStoreDefinition<"help", {
  load: () => any;
  pages: Ref<null, null>;
  urlFor: (routeName, lang) => any;
}>;
```

#50 (DOCS_GOALS.md H4): the pages of the manuals from the help API, asked
once per page load. A failed request is asked again the next time; until
then the help opens the manual's start page.
