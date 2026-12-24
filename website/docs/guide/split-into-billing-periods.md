---
description: "Get the start, end and length of each billing period, and what to charge for part of one."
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

## Part-period charges

When a customer joins partway through a period, <Code ts=".share({ from })" rust=".share_from()" /> gives the days they use. They pay for the day they join.

```js run
dq.billingPeriods({
  start: '2027-01-01',
  every: 'month',
  count: 3,
}).share({ from: '2027-01-22' })
```

```rust run
dq::billing_periods("2027-01-01", "month", 3)
    .share_from("2027-01-22")?
```

They use `days` of the `of` days in the period. <Code ts="share" rust=".share()" /> is one divided by the other, so multiply the price by it:

<For lang="typescript">

```js
const { share } = periods.share({ from: '2027-01-22' })
const charge = Math.round(priceInCents * share)
```

</For>

<For lang="rust">

```rust
let used = periods.share_from("2027-01-22")?;
let charge = (price_in_cents * used.share()).round();
```

</For>

The share is not rounded, so round the charge.

### When a customer leaves

Pass the last day they use, which counts too. This one leaves on 7 February.

```js run
dq.billingPeriods({
  start: '2027-01-01',
  every: 'month',
  count: 3,
}).share({ to: '2027-02-07' })
```

```rust run
dq::billing_periods("2027-01-01", "month", 3)
    .share_to("2027-02-07")?
```

To work out a refund, take the share away from 1.

### Both in one period

```js run
dq.billingPeriods({
  start: '2027-01-01',
  every: 'month',
  count: 3,
}).share({ from: '2027-01-10', to: '2027-01-19' })
```

```rust run
dq::billing_periods("2027-01-01", "month", 3)
    .share_between("2027-01-10", "2027-01-19")?
```

Both dates have to be in the same period. For a longer stay, charge for the first and last periods separately. A date that is not in any of the periods is [an error](../reference/errors.md#date-outside-the-billing-periods).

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
