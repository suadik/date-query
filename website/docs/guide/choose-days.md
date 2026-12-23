---
description: "Match one day, several days, or a whole group."
---

# Choose days

## Several days

```js run
dq.get.all(['mon', 'wed']).in('mar 2026')
```

```rust run
dq::all(["mon", "wed"]).within("mar 2026")?
```

## Weekdays and weekends

<Code ts="'weekday'" rust='"weekday"' /> is Monday to Friday, and <Code ts="'weekend'" rust='"weekend"' /> is Saturday and Sunday.

```js run
dq.get.count('weekday').in('mar 2026')
```

```rust run
dq::count("weekday").within("mar 2026")?
```

```js run
dq.get.all('weekend').in('mar 2026')
```

```rust run
dq::all("weekend").within("mar 2026")?
```

## A different weekend

Use <Code ts="withWeekend()" rust="with_weekend()" /> where the weekend falls on other days. <Code ts="'weekday'" rust='"weekday"' /> becomes every other day.

```js run
const local = dq.withWeekend(['fri', 'sat'])

local.get.all('weekend').in('mar 2026')
```

```rust run
let local = dq::with_weekend(["fri", "sat"])?;

local.all("weekend").within("mar 2026")?
```

<For lang="typescript">

It returns a copy, so `dq` itself keeps Saturday and Sunday.

</For>

<For lang="rust">

It returns a value with the same functions as `dq`, which itself keeps Saturday and Sunday.

</For>
