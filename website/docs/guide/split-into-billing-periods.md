---
description: "Get the start, end and length of each billing period, for subscriptions and part-month charges."
---

# Split into billing periods

<Code ts="dq.billingPeriods()" rust="dq::billing_periods()" /> gives periods that follow each other without gaps. Finish it with `.list()`.

```js run
dq.billingPeriods({
  start: '2027-01-15',
  every: 'month',
  count: 3,
}).list()
```

```rust run
dq::billing_periods("2027-01-15", "month", 3).list()?
```

A period includes both its `start` and its `end`, and `days` counts them both.

## Other lengths

Periods can be days, weeks, months or years long, or several of them.

```js run
dq.billingPeriods({
  start: '2027-01-01',
  every: '3 months',
  count: 4,
}).list()
```

```rust run
dq::billing_periods("2027-01-01", "3 months", 4).list()?
```

## Part-month charges

To charge for part of a period, divide the days used by `days`. Take a customer who joins on 1 February, in the period from 15 January to 14 February. Both ends count, so they use 14 of its 31 days.

<For lang="typescript">

```js
const [period] = dq.billingPeriods({
  start: '2027-01-15',
  every: 'month',
  count: 1,
}).list()

const joined = '2027-02-01'
const msUsed = Date.parse(period.end) - Date.parse(joined)
const daysUsed = msUsed / 86_400_000 + 1
const charge = price * daysUsed / period.days
```

</For>

<For lang="rust">

```rust
let periods = dq::billing_periods("2027-01-15", "month", 1)
    .list()?;
let period = periods[0];

let joined = dq::Date::constant(2027, 2, 1);
let days_used = (period.end - joined).get_days() + 1;
let charge = price * f64::from(days_used) / f64::from(period.days);
```

</For>

dates-query works out dates only, so prices and rounding are up to your app.

## Short months

A period that starts on the 31st starts on the last day of a shorter month, and goes back to the 31st after it.

```js run
dq.billingPeriods({
  start: '2027-01-31',
  every: 'month',
  count: 3,
}).list()
```

```rust run
dq::billing_periods("2027-01-31", "month", 3).list()?
```

For periods that start in a short month but belong to the end of the month, add <Code ts="day: 31" rust=".day(31)" />, as in [a schedule](./build-a-schedule.md#short-months).

Weekends and holidays don't change billing periods. To move the date you charge on, use [a schedule](./build-a-schedule.md) with the same start.
