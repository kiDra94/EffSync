---
description: "contexts/identity-access/presentation/security/google-callback.filter in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/google-callback.filter

## Classes

### GoogleCallbackFilter

The Google callback is a browser navigation, so every failure goes back to
the login page with its message (#147 FE6), not to a JSON page (#152,
decision C3): a wrong OAuth state, a cancel at Google, a failed code
exchange. An account conflict (409) gets its own message, since trying
again won't help there (decision C4).

#### Implements

- `ExceptionFilter`

#### Constructors

##### Constructor

```ts
new GoogleCallbackFilter(): GoogleCallbackFilter;
```

###### Returns

[`GoogleCallbackFilter`](#googlecallbackfilter)

#### Methods

##### catch()

```ts
catch(exception, host): void;
```

Method to implement a custom exception filter.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `exception` | `unknown` | the class of the exception being handled |
| `host` | `ArgumentsHost` | used to access an array of arguments for the in-flight request |

###### Returns

`void`

###### Implementation of

`ExceptionFilter.catch`
