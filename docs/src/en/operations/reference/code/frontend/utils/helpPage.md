---
description: "utils/helpPage in EffSync's frontend code: its exports and their doc comments."
---

# utils/helpPage

## Functions

### helpPageUrl()

```ts
function helpPageUrl(pages, __namedParameters): any;
```

The address of the page for `routeName` in `lang`: the page whose
`appRoutes` name the route (the one naming the fewest routes, as the most
specific), else the start page of that language.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `pages` | `any` |
| `__namedParameters` | \{ `lang`: `any`; `routeName`: `any`; \} |
| `__namedParameters.lang` | `any` |
| `__namedParameters.routeName` | `any` |

#### Returns

`any`

***

### helpStartUrl()

```ts
function helpStartUrl(lang): any;
```

The manual's start page in a language: /help/ in German, /help/en/ in English.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `lang` | `any` |

#### Returns

`any`
