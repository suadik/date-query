---
description: "Repeat a date for payments, payroll and billing, and decide what happens on weekends and holidays."
---

# Build a schedule

A schedule starts on a date and repeats. Finish it with `.list()`, ask for the [next date](#the-next-date), or [add it to a calendar](./add-to-a-calendar.md).

<For lang="rust">

Pass the first date, how often it repeats, and how many dates you want.

</For>

```js run
dq.schedule({ start: '2027-01-08', every: '2 weeks', count: 4 }).list()
```

```rust run
dq::schedule("2027-01-08", "2 weeks", 4).list()?
```

Each result has the date by the rule (`due`), the date to use (`date`), and whether they differ (<Code ts="moved" rust="moved()" />). dates-query works out dates only, so amounts and interest are up to your app.

## Installments

A purchase paid off in six payments, on the last day of each month. A payment that lands on a weekend or holiday moves to the next working day.

```js run
dq.schedule({ start: '2027-01-31', every: 'month', count: 6 })
  .holidays(['2027-05-31'])
  .moveTo('next working day')
  .list()
```

```rust run
dq::schedule("2027-01-31", "month", 6)
    .holidays(["2027-05-31"])
    .move_to(dq::WorkingDay::Next)
    .list()?
```

Some payment plans keep every payment in its own month. With <Code ts="sameMonth" rust=".move_within_month()" />, a date that would leave the month moves the other way.

```js run
dq.schedule({ start: '2027-01-31', every: 'month', count: 3 })
  .moveTo('next working day', { sameMonth: true })
  .list()
```

```rust run
dq::schedule("2027-01-31", "month", 3)
    .move_within_month(dq::WorkingDay::Next)
    .list()?
```

## The next date

Find the next payment after any date, such as today, without listing the whole schedule.

```js run
dq.schedule({ start: '2027-01-31', every: 'month', count: 12 })
  .moveTo('next working day')
  .next('2027-02-10')
```

```rust run
dq::schedule("2027-01-31", "month", 12)
    .move_to(dq::WorkingDay::Next)
    .next("2027-02-10")?
```

A payment on the date you pass doesn't count, and a moved payment counts on the date it moved to. After the last one, you get <Code ts="undefined" rust="None" />.

## Payroll

Pay on the 25th, or on the working day before it.

```js run
dq.schedule({ start: '2027-07-25', every: 'month', count: 3 })
  .moveTo('previous working day')
  .list()
```

```rust run
dq::schedule("2027-07-25", "month", 3)
    .move_to(dq::WorkingDay::Previous)
    .list()?
```

## A day of the week

Many companies pay on the last Friday of the month. Say which one with <Code ts="on" rust=".on()" />.

```js run
dq.schedule({
  start: '2027-01-01',
  every: 'month',
  on: 'last fri',
  count: 3,
}).list()
```

```rust run
dq::schedule("2027-01-01", "month", 3)
    .on("last fri")
    .list()?
```

Use `first`, `second`, `third`, `fourth` or `last`, then any [day or group](./choose-days.md). <Code ts="'last weekday'" rust='"last weekday"' /> is the last day of the month that is not on a weekend.

The start doesn't have to fall on that day. The schedule begins on the first one that is not before it.

It works with years too. This is the fourth Thursday of every November:

```js run
dq.schedule({
  start: '2027-11-01',
  every: 'year',
  on: 'fourth thu',
  count: 3,
}).list()
```

```rust run
dq::schedule("2027-11-01", "year", 3)
    .on("fourth thu")
    .list()?
```

## Subscriptions

Bill on the same day each month. Without <Code ts=".moveTo()" rust=".move_to()" />, dates stay where they fall.

```js run
dq.schedule({ start: '2027-01-30', every: 'month', count: 4 }).list()
```

```rust run
dq::schedule("2027-01-30", "month", 4).list()?
```

To know which days each payment covers, [split into billing periods](./split-into-billing-periods.md).

## Short months

A month without the day uses its last day, and the next month goes back to the usual one.

A schedule repeats on the day it starts, so one that starts on 28 February repeats on the 28th. Add <Code ts="day" rust=".day(31)" /> when you mean the end of the month.

```js run
dq.schedule({ start: '2027-02-28', every: 'month', day: 31, count: 3 }).list()
```

```rust run
dq::schedule("2027-02-28", "month", 3).day(31).list()?
```

## Skip dates

For classes and appointments, you can drop a date instead of moving it. Another is added at the end, so you still get the full count.

```js run
dq.schedule({ start: '2027-05-17', every: 'week', count: 4 })
  .holidays('2027-05-31')
  .skipDaysOff()
  .list()
```

```rust run
dq::schedule("2027-05-17", "week", 4)
    .holidays("2027-05-31")
    .skip_days_off()
    .list()?
```

<Code ts=".skipDaysOff()" rust=".skip_days_off()" /> skips weekends and holidays. For something that takes place on a weekend, use <Code ts=".skipHolidays()" rust=".skip_holidays()" />.

## A different weekend

Schedules use the weekend set by [<Code ts="withWeekend()" rust="with_weekend()" />](./choose-days.md#a-different-weekend).

```js run
dq.withWeekend(['fri', 'sat'])
  .schedule({ start: '2027-01-01', every: 'month', count: 2 })
  .moveTo('next working day')
  .list()
```

```rust run
dq::with_weekend(["fri", "sat"])?
    .schedule("2027-01-01", "month", 2)
    .move_to(dq::WorkingDay::Next)
    .list()?
```
