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

## Every year

Leave out the year, and a day comes back every year.

```js run
dq.get.count('weekday').except(['25 dec', '1 jan']).from(2026).to(2028)
```

```rust run
dq::count("weekday").except(["25 dec", "1 jan"]).from(2026).to(2028)?
```

Write the day before the month. <Code ts="'29 feb'" rust='"29 feb"' /> only counts in leap years.

This also works in `.holidays()`, for [schedules](./build-a-schedule.md), [due dates](./work-out-due-dates.md) and [working days](./count-working-days.md). A holiday that falls on a weekend is not moved to a weekday, so add the replacement day yourself if your country has one.

## Easter holidays

Holidays that move with Easter work by name, for any year.

```js run
dq.get.all('fri').except('good friday').in('mar 2027')
```

```rust run
dq::all("fri").except("good friday").within("mar 2027")?
```

| Name | When |
| --- | --- |
| `maundy thursday` | 3 days before Easter Sunday |
| `good friday` | 2 days before |
| `easter sunday` or `easter` | Easter Sunday |
| `easter monday` | 1 day after |
| `ascension day` | 39 days after |
| `whit monday` | 50 days after |
| `corpus christi` | 60 days after |

They follow the Western date of Easter. Orthodox churches often celebrate it on another day, so list those dates yourself.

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
