---
description: "utils/ruleText in EffSync's frontend code: its exports and their doc comments."
---

# utils/ruleText

## Functions

### ruleText()

```ts
function ruleText(
   rule, 
   tasks, 
   t
): any;
```

#147 FE9 (frame 6-2): a completion rule (T105) as one line:
"Sensoren UND Server UND (Protokoll ODER Präsentation)". Groups inside a
group are bracketed; NOT stands in front of its operand. `t` translates
the operator keys rule.AND, rule.OR, rule.XOR and rule.NOT.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `rule` | `any` |
| `tasks` | `any` |
| `t` | `any` |

#### Returns

`any`
