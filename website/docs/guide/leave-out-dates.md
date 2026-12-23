---
description: "Use .except() to skip holidays or longer breaks. It works with every query."
---

# Leave out dates

## Holidays

```js run
const holidays = ['2026-12-24', '2026-12-25']

dq.get.count('weekday').except(holidays).in('dec 2026')
```

```rust run
let holidays = ["2026-12-24", "2026-12-25"];

dq::count("weekday").except(holidays).within("dec 2026")?
```

When the match itself is left out, you get the next best one.

```js run
dq.get.last('fri').except('2026-12-25').in('dec 2026')
```

```rust run
dq::last("fri").except("2026-12-25").within("dec 2026")?
```

## Whole months or years

```js run
dq.get.count('sat').except(['jul 2026', 'aug 2026']).in('2026')
```

```rust run
dq::count("sat").except(["jul 2026", "aug 2026"]).within("2026")?
```

:::tip

Put `.except()` before <Code ts=".in()" rust=".within()" /> or `.from()`, because those two run the query.

:::
