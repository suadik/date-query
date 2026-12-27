---
description: "Every method, what you pass and what it returns."
---

# API

<For lang="typescript">

Everything is on the one object you import, `dq`.

</For>

<For lang="rust">

Everything is in the crate, imported here as `dq`. Every method that finishes a query, schedule or count returns a `Result`, and the tables show what is inside it. See [Rust](./rust.md) for the types, and [docs.rs](https://docs.rs/dates-query) for every signature.

</For>

## Queries

<For lang="typescript">

These are on `dq.get`.

| Method | The query returns |
| --- | --- |
| `all(days)` | `string[]`, in date order |
| `first(days)` | `string` or `undefined` |
| `last(days)` | `string` or `undefined` |
| `nth(n, days)` | `string` or `undefined`, counting from 1 |
| `count(days)` | `number` |

</For>

<For lang="rust">

| Function | The query returns |
| --- | --- |
| `dq::all(days)` | `Vec<Date>`, in date order |
| `dq::first(days)` | `Option<Date>` |
| `dq::last(days)` | `Option<Date>` |
| `dq::nth(n, days)` | `Option<Date>`, counting from 1 |
| `dq::count(days)` | `usize` |

</For>

See [accepted input](./accepted-input.md) for the days you can pass.

## Finish the query

<For lang="typescript">

| Method | What it does |
| --- | --- |
| `.in(period)` | Searches one period and returns the result. |
| `.from(start).to(end)` | Searches a range, including both ends, and returns the result. |
| `.except(periods)` | Leaves out one period or [yearly holiday](./accepted-input.md#holidays-and-dates-to-leave-out), or a list of them. Goes before the other two, and can be repeated. |

</For>

<For lang="rust">

| Method | What it does |
| --- | --- |
| `.within(period)` | Searches one period and returns the result. |
| `.from(start).to(end)` | Searches a range, including both ends, and returns the result. |
| `.except(periods)` | Leaves out one period or [yearly holiday](./accepted-input.md#holidays-and-dates-to-leave-out), or a list of them. Goes before the other two, and can be repeated. |

</For>

## Schedules

<For lang="typescript">

Start one with `dq.schedule(options)`.

| Option | What it is |
| --- | --- |
| `start` | The first due date, such as `'2027-01-31'` |
| `every` | `'day'` `'week'` `'month'` `'year'`, or several, such as `'2 weeks'` |
| `count` | How many dates to return |
| `day` | Optional. The day of the month to repeat on, when the first month is too short to have it |
| `on` | Optional. The day of the week to repeat on in each month, such as `'last fri'`. The schedule begins on the first one that is not before `start` |

| Method | What it does |
| --- | --- |
| `.holidays(periods)` | Adds one holiday or a list of them. Months, years and [yearly holidays](./accepted-input.md#holidays-and-dates-to-leave-out) work too. Can be repeated. |
| `.moveTo('next working day')` | Moves dates that fall on a weekend or holiday forward. |
| `.moveTo('previous working day')` | Moves them back. |
| `.skipDaysOff()` | Drops them, and adds dates at the end to keep the count. |
| `.skipHolidays()` | The same, but only for holidays. |
| `.list()` | Returns a list of `{ due, date, moved }`. |
| `.next(date)` | Returns the first `{ due, date, moved }` after a date, or `undefined` when there is none. |
| `.toCalendar(options)` | Returns the text of an `.ics` file. |

| Calendar option | What it is |
| --- | --- |
| `title` | The title of each event. `{n}` is its number and `{count}` is how many there are |
| `reminder` | Optional. How long before each date to remind, at 9 in the morning, such as `'1 day'` |
| `id` | Optional. Your own name for the schedule, which keeps its events apart from others in the same calendar |

`.moveTo()` accepts `{ sameMonth: true }` as a second value, to move the other way when the date would leave its month. If you use more than one of `.moveTo()`, `.skipDaysOff()` and `.skipHolidays()`, the last one applies.

</For>

<For lang="rust">

Start one with `dq::schedule(start, every, count)`.

| Value | What it is |
| --- | --- |
| `start` | The first due date, such as `"2027-01-31"` |
| `every` | `"day"` `"week"` `"month"` `"year"`, or several, such as `"2 weeks"` |
| `count` | How many dates to return |

| Method | What it does |
| --- | --- |
| `.day(day)` | Sets the day of the month to repeat on, when the first month is too short to have it. |
| `.on(weekday)` | Repeats on a day of the week in each month, such as `"last fri"`. The schedule begins on the first one that is not before `start`. |
| `.holidays(periods)` | Adds one holiday or a list of them. Months, years and [yearly holidays](./accepted-input.md#holidays-and-dates-to-leave-out) work too. Can be repeated. |
| `.move_to(day)` | Moves dates that fall on a weekend or holiday to `WorkingDay::Next` or `WorkingDay::Previous`. |
| `.move_within_month(day)` | The same as `.move_to()`, but moves the other way when the date would leave its month. |
| `.skip_days_off()` | Drops them, and adds dates at the end to keep the count. |
| `.skip_holidays()` | The same, but only for holidays. |
| `.list()` | Returns a `Vec<ScheduledDate>`. |
| `.next(date)` | Returns an `Option<ScheduledDate>` with the first one after a date. |
| `.to_calendar(event)` | Returns a `String` with the text of an `.ics` file. Pass a title or a `CalendarEvent`. |

| Calendar event | What it does |
| --- | --- |
| `CalendarEvent::new(title)` | Sets the title of each event. `{n}` is its number and `{count}` is how many there are. |
| `.reminder(days)` | Reminds that many days before each date, at 9 in the morning. |
| `.id(id)` | Sets your own name for the schedule, which keeps its events apart from others in the same calendar. |

If you use more than one of the methods that move or skip dates, the last one applies.

</For>

## Billing periods

<For lang="typescript">

Start with `dq.billingPeriods(options)`. The options are `start`, `every`, `count` and the optional `day`, as in a schedule.

| Method | What it does |
| --- | --- |
| `.list()` | Returns a list of `{ start, end, days }`. |
| `.share({ from, to })` | Returns `{ days, of, share }` for the part of a period that is used. `from` is the first day used and `to` is the last. Pass one or both. |

</For>

<For lang="rust">

Start with `dq::billing_periods(start, every, count)`. The values are the same as in a schedule.

| Method | What it does |
| --- | --- |
| `.day(day)` | Sets the day of the month that periods start on, when the first month is too short to have it. |
| `.list()` | Returns a `Vec<BillingPeriod>`. |
| `.share_from(date)` | Returns a `PeriodShare` for the days from a date to the end of its period. |
| `.share_to(date)` | Returns one for the days from the start of the period to a date, including it. |
| `.share_between(from, to)` | Returns one for the days between two dates in the same period, including both. |

</For>

## Payment terms

<For lang="typescript">

Start with `dq.paymentTerms(terms)`, where `terms` is such as `'30 days'` or `'30 days from month end'`.

| Method | What it does |
| --- | --- |
| `.holidays(periods)` | Adds one holiday or a list of them. Months, years and [yearly holidays](./accepted-input.md#holidays-and-dates-to-leave-out) work too. Can be repeated. |
| `.moveTo(day, options)` | Moves due dates that fall on a weekend or holiday, as in a schedule. |
| `.dueDate(invoiceDate)` | Returns the date to pay by. |

</For>

<For lang="rust">

Start with `dq::payment_terms(terms)`, where `terms` is such as `"30 days"` or `"30 days from month end"`.

| Method | What it does |
| --- | --- |
| `.holidays(periods)` | Adds one holiday or a list of them. Months, years and [yearly holidays](./accepted-input.md#holidays-and-dates-to-leave-out) work too. Can be repeated. |
| `.move_to(day)` | Moves due dates that fall on a weekend or holiday to `WorkingDay::Next` or `WorkingDay::Previous`. |
| `.move_within_month(day)` | The same as `.move_to()`, but moves the other way when the date would leave its month. |
| `.due_date(invoice_date)` | Returns the date to pay by. |

</For>

## Working days

<For lang="typescript">

Start with `dq.workingDays()`.

| Method | What it does |
| --- | --- |
| `.holidays(periods)` | Adds one holiday or a list of them. Months, years and [yearly holidays](./accepted-input.md#holidays-and-dates-to-leave-out) work too. Can be repeated. |
| `.add(date, days)` | Returns the date that many working days later, or earlier for a negative number. `0` returns the date itself. |
| `.next(date)` | Returns the first working day after the date. |
| `.previous(date)` | Returns the last working day before the date. |
| `.isWorkingDay(date)` | Returns `true` when the date is not on a weekend or holiday. |

Each `date` is a string such as `'2026-12-23'`.

</For>

<For lang="rust">

Start with `dq::working_days()`.

| Method | What it does |
| --- | --- |
| `.holidays(periods)` | Adds one holiday or a list of them. Months, years and [yearly holidays](./accepted-input.md#holidays-and-dates-to-leave-out) work too. Can be repeated. |
| `.add(date, days)` | Returns the date that many working days later, or earlier for a negative number. `0` returns the date itself. |
| `.next(date)` | Returns the first working day after the date. |
| `.previous(date)` | Returns the last working day before the date. |
| `.is_working_day(date)` | Returns `true` when the date is not on a weekend or holiday. |

Each `date` is text such as `"2026-12-23"`, or a `Date`.

</For>

## Weekend

<For lang="typescript">

`dq.withWeekend(days)` returns a copy of `dq` that uses other weekend days. Pass one day or a list, and leave at least one weekday.

</For>

<For lang="rust">

`dq::with_weekend(days)` returns a `Result` with a `DateQuery`, which has the functions above and uses other weekend days. Pass one day or a list, and leave at least one weekday.

</For>

## Financial year

<For lang="typescript">

`dq.financialYear(options)` returns a copy of `dq` whose years, half-years and quarters start in another month or on another day.

| Option | What it is |
| --- | --- |
| `startsIn` | The month the year starts in, such as `'april'` |
| `startsOn` | The day the year starts on, such as `'6 april'`. Use this or `startsIn`, not both |
| `namedAfter` | Optional. `'start'` when 2027 is the year that starts in 2027, which is the default, or `'end'` when it is the one that ends in 2027 |

To change the weekend too, use one after the other: `dq.withWeekend(days).financialYear(options)`.

</For>

<For lang="rust">

`dq::financial_year(start, named_after)` returns a `Result` with a `DateQuery` whose years, half-years and quarters start in another month or on another day.

| Value | What it is |
| --- | --- |
| `start` | The month the year starts in, such as `"april"`, or the day it starts on, such as `"6 april"` |
| `named_after` | `NamedAfter::Start` when 2027 is the year that starts in 2027, or `NamedAfter::End` when it is the one that ends in 2027 |

To change the weekend too, use one after the other: `dq::with_weekend(days)?.financial_year(start, named_after)?`.

</For>
