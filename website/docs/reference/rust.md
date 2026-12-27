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
| `dq::Periods` | One period or yearly holiday, or a list of them, for dates to leave out |
| `dq::DayQuery<T>` | A query that has its days but no period yet |
| `dq::RangeQuery<T>` | A query waiting for `.to()` |
| `dq::Interval` | How often a schedule or billing period repeats, such as `"2 weeks"` |
| `dq::Schedule` | A schedule waiting for `.list()`, `.next()` or `.to_calendar()` |
| `dq::CalendarEvent` | What the events of a calendar file look like |
| `dq::ScheduledDate` | One date in a schedule, with `due`, `date` and `moved()` |
| `dq::WorkingDay` | Which way to move a date, `Next` or `Previous` |
| `dq::BillingPeriods` | Billing periods waiting for `.list()` or a share |
| `dq::BillingPeriod` | One period, with `start`, `end` and `days` |
| `dq::PeriodShare` | How much of a period is used, with `days`, `of` and `share()` |
| `dq::PaymentTerms` | Payment terms waiting for `.due_date()` |
| `dq::WorkingDays` | What `dq::working_days()` returns |
| `dq::NamedAfter` | Which calendar year names a financial year, `Start` or `End` |
| `dq::DateQuery` | What `dq::with_weekend()` and `dq::financial_year()` return |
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
| `InvalidStart` | The start of a schedule or of billing periods is not a date |
| `InvalidInterval` | The interval of a schedule or of billing periods is not recognised |
| `InvalidCount` | The count of a schedule or of billing periods is 0 |
| `InvalidDayOfMonth` | `.day()` was given a number that is not from 1 to 31 |
| `UnusedDayOfMonth` | `.day()` was used with days or weeks |
| `StartNotOnDay` | The schedule starts on another day than the one in `.day()` |
| `InvalidWeekday` | `.on()` was given something other than a position and a day, such as `"last fri"` |
| `UnusedWeekday` | `.on()` was used with days or weeks |
| `DayAndWeekday` | `.day()` and `.on()` were used together |
| `NoWorkingDayInMonth` | `.move_within_month()` found no working day in the month |
| `ScheduleOutOfRange` | The schedule goes past the year 9999, or never lands on a working day |
| `BillingPeriodOutOfRange` | The billing periods go past the year 9999 |
| `DateOutsidePeriods` | The date to work out a share for is not in any of the billing periods |
| `ShareAcrossPeriods` | `.share_between()` was given dates in different billing periods |
| `InvalidTerms` | The payment terms are not recognised |
| `DueDateOutOfRange` | The due date is outside the years 0000 to 9999 |
| `InvalidDate` | The date on an invoice, or the date to count working days from, find the next one after or work out a share from, is not a date |
| `InvalidMonth` | The month or day a financial year starts on is not recognised, or is 29 February |
| `InvalidTitle` | The title of a calendar event is blank |
| `InvalidId` | The id of a calendar event is blank |
| `WorkingDayOutOfRange` | The working day is outside the years 0000 to 9999 |

## Coming from the npm package

| npm | Rust |
| --- | --- |
| `dq.get.all(days)` | `dq::all(days)` |
| `.in(period)` | `.within(period)`, because `in` is a reserved word |
| `dq.schedule({ start, every, count })` | `dq::schedule(start, every, count)` |
| `day: 31` | `.day(31)` |
| `on: 'last fri'` | `.on("last fri")` |
| `dq.billingPeriods({ start, every, count })` | `dq::billing_periods(start, every, count)` |
| `.share({ from })`, `.share({ to })` | `.share_from(date)`, `.share_to(date)` |
| `.share({ from, to })` | `.share_between(from, to)` |
| `share` | `share()` |
| `dq.financialYear({ startsIn: 'april' })` | `dq::financial_year("april", NamedAfter::Start)` |
| `dq.financialYear({ startsOn: '6 april' })` | `dq::financial_year("6 april", NamedAfter::Start)` |
| `dq.paymentTerms(terms).dueDate(date)` | `dq::payment_terms(terms).due_date(date)` |
| `.moveTo('next working day')` | `.move_to(WorkingDay::Next)` |
| `{ sameMonth: true }` | `.move_within_month(WorkingDay::Next)` |
| `.toCalendar({ title })` | `.to_calendar(title)` |
| `reminder: '1 day'`, `id: 'order-1042'` | `CalendarEvent::new(title).reminder(1).id("order-1042")` |
| `moved` | `moved()` |

Two things also behave differently:

- Dates are `Date` values, not strings.
- A period that isn't recognised is an error. The npm package finds nothing.
