---
description: "Search one year, month or date with .in(), or a range with .from().to()."
---

# Choose a period

## One period

```js run
dq.get.all('tue').in('mar 2026')
```

```js run
dq.get.count('tue').in(2026)
```

## A range

Both ends are included.

```js run
dq.get.all('tue').from('2026-03-10').to('2026-04-02')
```

## Mix dates, months and years

A range runs from the start of the first period to the end of the last. This one ends on 31 December 2026.

```js run
dq.get.count('tue').from('nov 2025').to('2026')
```
