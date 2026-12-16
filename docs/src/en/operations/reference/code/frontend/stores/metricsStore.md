---
description: "stores/metricsStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/metricsStore

## Variables

### useMetricsStore

```ts
const useMetricsStore: SetupStoreDefinition<"metrics", {
  getMetric: (type, params) => any;
  loadDashboardCounts: (__namedParameters) => Promise<{
     openTasks: number | null;
  }>;
}>;
```

The dashboard's data (FA-30 to FA-35, M24): the metrics and the counts of
the tiles. The dashboard and its charts read them through this store, not
through the api/ layer (M25, decision Q19).
