---
description: "EffSync's code reference: the backend's and the frontend's modules, generated from the doc comments in the code."
---

# Code reference

The code's own documentation, generated with TypeDoc from the doc comments, so it says what the code says. Read it to find where something happens before opening the repository.

| Part | What it covers |
|---|---|
| [Backend](./backend/) | the NestJS backend by bounded context: domain, use cases, ports, Prisma, controllers and DTOs |
| [Frontend](./frontend/) | the Vue app's `api/`, `stores/`, `composables/` and `utils/` |

The [REST API](../api/) reference describes the routes as a client sees them; this one describes the code behind them.

## Keeping it current

Every exported class, function, type, interface, enum and variable has a doc comment; methods and properties have one where the name doesn't say it all. CI fails when one is missing, when a comment has an unknown tag, or when the pages are older than the code:

```bash
cd docs
npm run gen:code     # after changing a doc comment or an export
npm run check:code   # what CI runs
```

The pages leave out where in a file something is defined, so a line moving doesn't change them.
