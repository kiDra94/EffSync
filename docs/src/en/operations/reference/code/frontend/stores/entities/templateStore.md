---
description: "stores/entities/templateStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/templateStore

## Variables

### useTemplateStore

```ts
const useTemplateStore: SetupStoreDefinition<"taskTemplate", {
  addTemplate: (template) => Promise<void>;
  editTemplate: (template_id, template) => Promise<void>;
  getTemplateById: (template_id) => Promise<any>;
  getTemplates: () => Promise<void>;
  removeTemplate: (template_id) => Promise<void>;
  templates: Ref<never[], never[]>;
}>;
```

The user's own task templates.
