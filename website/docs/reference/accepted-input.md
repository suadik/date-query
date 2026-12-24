---
description: "Names work in full or as their first three letters, in any case."
---

# Accepted input

## Days

<For lang="typescript">

| Input | Examples |
| --- | --- |
| Day | `'tue'` `'Tue'` `'Tuesday'` |
| Group | `'weekday'` `'weekend'` |
| List | `['mon', 'wed']` |

</For>

<For lang="rust">

| Input | Examples |
| --- | --- |
| Day | `"tue"` `"Tue"` `"Tuesday"` |
| Group | `"weekday"` `"weekend"` |
| List | `["mon", "wed"]` |

Text can be a `&str` or a `String`. A list can be an array, a slice or a `Vec`.

</For>

## Periods

<For lang="typescript">

| Input | Examples |
| --- | --- |
| Year, with four digits | `2026` `'2026'` |
| Half-year | `'h1 2026'` `'H2 2026'` |
| Quarter | `'q1 2026'` `'Q4 2026'` |
| Month | `'mar 2026'` `'March 2026'` |
| Date | `'2026-03-10'` |

</For>

<For lang="rust">

| Input | Examples |
| --- | --- |
| Year, with four digits | `2026` `"2026"` |
| Half-year | `"h1 2026"` `"H2 2026"` |
| Quarter | `"q1 2026"` `"Q4 2026"` |
| Month | `"mar 2026"` `"March 2026"` |
| Date | `"2026-03-10"`, or a `Date` |

You can pass a `Date` from one query to the next.

</For>

Years, half-years and quarters start in January, unless you use [a financial year](../guide/choose-a-period.md#a-financial-year).
