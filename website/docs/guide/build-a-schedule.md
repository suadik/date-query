---
description: "Repeat a date for payments, payroll and billing, and decide what happens on weekends and holidays."
---

# Build a schedule

A schedule starts on a date and repeats. Finish it with `.list()`.

```js run
dq.schedule({ start: '2027-01-08', every: '2 weeks', count: 4 }).list()
```

Each result has the date by the rule (`due`), the date to use (`date`), and whether they differ (`moved`). dates-query works out dates only, so amounts and interest are up to your app.

## Loan repayments

Six payments on the last day of each month. A payment that lands on a weekend or holiday moves to the next working day.

```js run
dq.schedule({ start: '2027-01-31', every: 'month', count: 6 })
  .holidays(['2027-05-31'])
  .moveTo('next working day')
  .list()
```

Some lenders want the payment to stay in the same month. With `sameMonth`, a date that would leave the month moves the other way.

```js run
dq.schedule({ start: '2027-01-31', every: 'month', count: 3 })
  .moveTo('next working day', { sameMonth: true })
  .list()
```

## Payroll

Pay on the 25th, or on the working day before it.

```js run
dq.schedule({ start: '2027-07-25', every: 'month', count: 3 })
  .moveTo('previous working day')
  .list()
```

## Subscriptions

Bill on the same day each month. Without `.moveTo()`, dates stay where they fall.

```js run
dq.schedule({ start: '2027-01-30', every: 'month', count: 4 }).list()
```

## Short months

A month without the day uses its last day, and the next month goes back to the usual one.

A schedule repeats on the day it starts, so one that starts on 28 February repeats on the 28th. Add `day` when you mean the end of the month.

```js run
dq.schedule({ start: '2027-02-28', every: 'month', day: 31, count: 3 }).list()
```

## Skip dates

For classes and appointments, you can drop a date instead of moving it. Another is added at the end, so you still get the full count.

```js run
dq.schedule({ start: '2027-05-17', every: 'week', count: 4 })
  .holidays('2027-05-31')
  .skipDaysOff()
  .list()
```

`.skipDaysOff()` skips weekends and holidays. For something that takes place on a weekend, use `.skipHolidays()`.

## A different weekend

Schedules use the weekend set by [`withWeekend()`](./choose-days.md#a-different-weekend).

```js run
dq.withWeekend(['fri', 'sat'])
  .schedule({ start: '2027-01-01', every: 'month', count: 2 })
  .moveTo('next working day')
  .list()
```
