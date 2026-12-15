---
description: "composables/usePopover in EffSync's frontend code: its exports and their doc comments."
---

# composables/usePopover

## Functions

### usePopover()

```ts
function usePopover(): object;
```

#147 FE5: a popover next to its button (the notification and account
menus). A click outside or Escape closes it; Escape gives the focus back
to the button.

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `hide()` | (`returnFocus`) => `void` |
| `onKeydown()` | (`event`) => `void` |
| `open` | `Ref`\<`boolean`, `boolean`\> |
| `root` | `Ref`\<`null`, `null`\> |
| `show()` | () => `void` |
| `toggle()` | () => `void` |
| `trigger` | `Ref`\<`null`, `null`\> |
