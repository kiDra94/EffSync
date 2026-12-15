---
description: "shared/presentation/trust-proxy in EffSync's backend code: its exports and their doc comments."
---

# shared/presentation/trust-proxy

## Functions

### trustProxyHops()

```ts
function trustProxyHops(value): number;
```

How many proxies in front of the backend Express trusts (#173, D6). One
(the default) is the reverse proxy of the README; the Docker setup has two,
the outer proxy and the frontend's nginx. With too few, every request seems
to come from a proxy, and the rate limits hit all users at once.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` \| `undefined` |

#### Returns

`number`
