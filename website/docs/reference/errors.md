---
description: "Finding nothing is not an error. A mistake in the day, the order of a range, or a date to leave out is."
---

# Errors

## Invalid day

```js run
dq.get.all('tues').in('2026')
```

## Range in the wrong order

```js run
dq.get.all('tue').from('2026').to('2025')
```

## Invalid date to leave out

```js run
dq.get.all('fri').except('25 dec').in('dec 2026')
```

## Period that isn't recognised

:::warning

This matches nothing instead of throwing. If a list is empty when you don't expect it, check how the period is written.

:::

```js run
dq.get.all('tue').in('2026-03')
```
