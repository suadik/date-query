---
description: "Everything is on the one object you import, dq."
---

# API

## dq.get

| Method | The query returns |
| --- | --- |
| `all(days)` | `string[]`, in date order |
| `first(days)` | `string` or `undefined` |
| `last(days)` | `string` or `undefined` |
| `nth(n, days)` | `string` or `undefined`, counting from 1 |
| `count(days)` | `number` |

See [accepted input](./accepted-input.md) for the days you can pass.

## Finish the query

| Method | What it does |
| --- | --- |
| `.in(period)` | Searches one period and returns the result. |
| `.from(start).to(end)` | Searches a range, including both ends, and returns the result. |
| `.except(periods)` | Leaves out one period or a list of them. Goes before the other two, and can be repeated. |

## dq.schedule(options)

| Option | What it is |
| --- | --- |
| `start` | The first due date, such as `'2027-01-31'` |
| `every` | `'day'` `'week'` `'month'` `'year'`, or several, such as `'2 weeks'` |
| `count` | How many dates to return |
| `day` | Optional. The day of the month to repeat on, when the first month is too short to have it |

| Method | What it does |
| --- | --- |
| `.holidays(periods)` | Adds one holiday or a list of them. Months and years work too. Can be repeated. |
| `.moveTo('next working day')` | Moves dates that fall on a weekend or holiday forward. |
| `.moveTo('previous working day')` | Moves them back. |
| `.skipDaysOff()` | Drops them, and adds dates at the end to keep the count. |
| `.skipHolidays()` | The same, but only for holidays. |
| `.list()` | Returns a list of `{ due, date, moved }`. |

`.moveTo()` accepts `{ sameMonth: true }` as a second value, to move the other way when the date would leave its month. If you use more than one of `.moveTo()`, `.skipDaysOff()` and `.skipHolidays()`, the last one applies.

## dq.workingDays()

| Method | What it does |
| --- | --- |
| `.holidays(periods)` | Adds one holiday or a list of them. Months and years work too. Can be repeated. |
| `.add(date, days)` | Returns the date that many working days later, or earlier for a negative number. `0` returns the date itself. |
| `.next(date)` | Returns the first working day after the date. |
| `.previous(date)` | Returns the last working day before the date. |
| `.isWorkingDay(date)` | Returns `true` when the date is not on a weekend or holiday. |

Each `date` is a string such as `'2026-12-23'`.

## dq.withWeekend(days)

Returns a copy of `dq` that uses other weekend days. Pass one day or a list, and leave at least one weekday.
