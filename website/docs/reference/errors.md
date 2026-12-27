---
description: "Finding nothing is not an error. A mistake in the day, the order of a range, a date to leave out, a schedule or another calculation is."
---

# Errors

<For lang="typescript">

Mistakes throw an `Error`, from the step that has the mistake.

</For>

<For lang="rust">

Mistakes come back as an `Err` with a `dq::Error`, from the step that finishes the query, schedule or other calculation. `dq::with_weekend()` returns its own. See [error values](./rust.md#error-values) to handle each one.

</For>

## Invalid day

```js run
dq.get.all('tues').in('2026')
```

```rust run
dq::all("tues").within("2026")?
```

## Range in the wrong order

```js run
dq.get.all('tue').from('2026').to('2025')
```

```rust run
dq::all("tue").from("2026").to("2025")?
```

## Invalid date to leave out

```js run
dq.get.all('fri').except('31 april').in('apr 2027')
```

```rust run
dq::all("fri").except("31 april").within("apr 2027")?
```

## Invalid schedule

```js run
dq.schedule({ start: '2027-01-31', every: 'fortnight', count: 6 })
```

```rust run
dq::schedule("2027-01-31", "fortnight", 6).list()?
```

## Invalid day of the week in a month

A month doesn't always have a fifth Friday, so use `last` for the final one.

```js run
dq.schedule({
  start: '2027-01-01',
  every: 'month',
  on: 'fifth fri',
  count: 3,
})
```

```rust run
dq::schedule("2027-01-01", "month", 3)
    .on("fifth fri")
    .list()?
```

## Invalid payment terms

```js run
dq.paymentTerms('net 30')
```

```rust run
dq::payment_terms("net 30").due_date("2027-01-15")?
```

## Invalid holiday

```js run
dq.schedule({ start: '2027-01-31', every: 'month', count: 6 }).holidays('2027-02-30')
```

```rust run
dq::schedule("2027-01-31", "month", 6)
    .holidays("2027-02-30")
    .list()?
```

## Schedule that never lands on a working day

```js run
dq.schedule({ start: '2027-01-02', every: 'week', count: 4 }).skipDaysOff().list()
```

```rust run
dq::schedule("2027-01-02", "week", 4).skip_days_off().list()?
```

## Invalid date to count from

```js run
dq.workingDays().next('dec 2026')
```

```rust run
dq::working_days().next("dec 2026")?
```

<For lang="typescript">

The number of days to add also has to be a whole number.

</For>

## Date outside the billing periods

```js run
dq.billingPeriods({ start: '2027-01-01', every: 'month', count: 3 })
  .share({ from: '2027-04-01' })
```

```rust run
dq::billing_periods("2027-01-01", "month", 3)
    .share_from("2027-04-01")?
```

## Dates in different billing periods

```js run
dq.billingPeriods({ start: '2027-01-01', every: 'month', count: 3 })
  .share({ from: '2027-01-22', to: '2027-02-07' })
```

```rust run
dq::billing_periods("2027-01-01", "month", 3)
    .share_between("2027-01-22", "2027-02-07")?
```

## Invalid financial year

```js run
dq.financialYear({ startsIn: 'q2' })
```

```rust run
dq::financial_year("q2", dq::NamedAfter::Start)?
    .count("fri")
    .within(2027)?
```

## Period that isn't recognised

<For lang="typescript">

:::warning

This matches nothing instead of throwing. If a list is empty when you don't expect it, check how the period is written.

:::

</For>

```js run
dq.get.all('tue').in('2026-03')
```

```rust run
dq::all("tue").within("2026-03")?
```
