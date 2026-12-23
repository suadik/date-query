---
single_language: true
description: "The types and errors in the crate, and how it differs from the npm package."
---

# Rust

## Dates

A date is a `Date` from the [jiff](https://docs.rs/jiff) crate, available as `dq::Date`. You can compare dates, do math with them and pass them to another query. They print as `YYYY-MM-DD`.

```rust
let friday = dq::last("fri").within("dec 2026")?;

if let Some(date) = friday {
    let paid = dq::working_days().add(date, 3)?;
    println!("{paid}"); // 2026-12-30
}
```

## Types

| Type | What it is |
| --- | --- |
| `dq::Date` | A date |
| `dq::Days` | A day, a group, or a list of them |
| `dq::Period` | A year, half-year, quarter, month or date |
| `dq::Periods` | One period or a list of them, for dates to leave out |
| `dq::DayQuery<T>` | A query that has its days but no period yet |
| `dq::RangeQuery<T>` | A query waiting for `.to()` |
| `dq::Interval` | How often a schedule repeats, such as `"2 weeks"` |
| `dq::Schedule` | A schedule waiting for `.list()` |
| `dq::ScheduledDate` | One date in a schedule, with `due`, `date` and `moved()` |
| `dq::WorkingDay` | Which way to move a date, `Next` or `Previous` |
| `dq::WorkingDays` | What `dq::working_days()` returns |
| `dq::DateQuery` | What `dq::with_weekend()` returns |
| `dq::Error` | What went wrong |

To accept the same input in your own function, use `impl Into`:

```rust
fn count_days(
    days: impl Into<dq::Days>,
    period: impl Into<dq::Period>,
) -> Result<usize, dq::Error> {
    dq::count(days).within(period)
}
```

## Error values

Match on the error to handle one kind. New kinds can be added later, so keep a `_` arm.

```rust
match dq::all("tue").within("2026-03") {
    Ok(dates) => println!("{} dates", dates.len()),
    Err(dq::Error::InvalidPeriod(text)) => {
        println!("Check how {text} is written")
    }
    Err(error) => println!("{error}"),
}
```

| Error | When |
| --- | --- |
| `InvalidDay` | A day name is not recognised |
| `InvalidPeriod` | A period, holiday or date to leave out is not recognised or doesn't exist |
| `InvalidRange` | The range ends before it starts |
| `InvalidNth` | `nth` was given 0 |
| `InvalidWeekend` | The weekend is empty or takes up the whole week |
| `InvalidStart` | The start of a schedule is not a date |
| `InvalidInterval` | The interval of a schedule is not recognised |
| `InvalidCount` | The count of a schedule is 0 |
| `InvalidDayOfMonth` | `.day()` was given a number that is not from 1 to 31 |
| `UnusedDayOfMonth` | `.day()` was used with days or weeks |
| `StartNotOnDay` | The schedule starts on another day than the one in `.day()` |
| `NoWorkingDayInMonth` | `.move_within_month()` found no working day in the month |
| `ScheduleOutOfRange` | The schedule goes past the year 9999, or never lands on a working day |
| `InvalidDate` | The date to count working days from is not a date |
| `WorkingDayOutOfRange` | The working day is outside the years 0000 to 9999 |

## Coming from the npm package

| npm | Rust |
| --- | --- |
| `dq.get.all(days)` | `dq::all(days)` |
| `.in(period)` | `.within(period)`, because `in` is a reserved word |
| `dq.schedule({ start, every, count })` | `dq::schedule(start, every, count)` |
| `day: 31` | `.day(31)` |
| `.moveTo('next working day')` | `.move_to(WorkingDay::Next)` |
| `{ sameMonth: true }` | `.move_within_month(WorkingDay::Next)` |
| `moved` | `moved()` |

Two things also behave differently:

- Dates are `Date` values, not strings.
- A period that isn't recognised is an error. The npm package finds nothing.
