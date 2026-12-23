---
description: "Match one day, several days, or a whole group."
---

# Choose days

## Several days

```js run
dq.get.all(['mon', 'wed']).in('mar 2026')
```

## Weekdays and weekends

`'weekday'` is Monday to Friday, and `'weekend'` is Saturday and Sunday.

```js run
dq.get.count('weekday').in('mar 2026')
```

```js run
dq.get.all('weekend').in('mar 2026')
```

## A different weekend

Use `withWeekend()` where the weekend falls on other days. `'weekday'` becomes every other day.

```js run
const local = dq.withWeekend(['fri', 'sat'])

local.get.all('weekend').in('mar 2026')
```

It returns a copy, so `dq` itself keeps Saturday and Sunday.
