---
title: Dates for payments, payroll and billing
sidebar_label: Introduction
description: "A small library for TypeScript, JavaScript and Rust that works out when money is due, around weekends and holidays."
slug: /
---

# Dates for payments, payroll and billing

Give dates-query a rule, such as "monthly on the 25th", and it returns the dates. Start with the example closest to what you are building.

## Installments

Split a purchase into monthly payments. One that lands on a weekend or holiday moves to the next working day.

```js run
dq.schedule({
  start: '2027-01-31',
  every: 'month',
  count: 3,
})
  .holidays(['2027-03-31'])
  .moveTo('next working day')
  .list()
```

```rust run
dq::schedule("2027-01-31", "month", 3)
    .holidays(["2027-03-31"])
    .move_to(dq::WorkingDay::Next)
    .list()?
```

`due` is the date by the rule, and `date` is the one to use. [More on schedules](./guide/build-a-schedule.md)

You can also find the [next payment](./guide/build-a-schedule.md#the-next-date) after a date, or [add the payments to a calendar](./guide/add-to-a-calendar.md).

## Payroll

Pay on the 25th, or on the working day before it.

```js run
dq.schedule({
  start: '2027-07-25',
  every: 'month',
  count: 3,
})
  .moveTo('previous working day')
  .list()
```

```rust run
dq::schedule("2027-07-25", "month", 3)
    .move_to(dq::WorkingDay::Previous)
    .list()?
```

You can also pay on [a day of the week](./guide/build-a-schedule.md#a-day-of-the-week), such as the last Friday of each month.

## Subscriptions

Get the first and last day of each billing period, and its length.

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

[More on billing periods](./guide/split-into-billing-periods.md), including [what to charge](./guide/split-into-billing-periods.md#part-period-charges) a customer who joins or leaves partway through one.

## Invoices

Turn payment terms into a due date. Thirty days from this invoice is a Sunday, so it is due on the Monday.

```js run
dq.paymentTerms('30 days')
  .moveTo('next working day')
  .dueDate('2027-01-15')
```

```rust run
dq::payment_terms("30 days")
    .move_to(dq::WorkingDay::Next)
    .due_date("2027-01-15")?
```

[More on due dates](./guide/work-out-due-dates.md)

## Find any date

You can also query dates like a database. Ask for every Tuesday in March, the last Friday of the year, or the number of weekdays in a quarter.

```js run calendar
dq.get.all('tue').in('mar 2026')
```

```rust run
dq::all("tue").within("mar 2026")?
```

Every query has three parts: what to get, which days, and when.

| Part | Options |
| --- | --- |
| [What to get](./guide/find-dates.md) | `all` `first` `last` `nth` `count` |
| [Which days](./guide/choose-days.md) | <Code ts="'tue'" rust='"tue"' /> <Code ts="['mon', 'wed']" rust='["mon", "wed"]' /> <Code ts="'weekday'" rust='"weekday"' /> <Code ts="'weekend'" rust='"weekend"' /> |
| [When](./guide/choose-a-period.md) | <Code ts=".in()" rust=".within()" /> or `.from().to()` |

You can also [leave out dates](./guide/leave-out-dates.md), such as holidays.

## Working days

For deliveries and support deadlines, [count working days](./guide/count-working-days.md) from a date.

## Good to know

<For lang="typescript">

- **Plain strings.** Dates come back as `YYYY-MM-DD`.
- **Same result everywhere.** The local time zone doesn't matter.
- **Small and typed.** There are no dependencies, and TypeScript types are included.

</For>

<For lang="rust">

- **Real dates.** Dates come back as `Date` values from the [jiff](https://docs.rs/jiff) crate, and print as `YYYY-MM-DD`.
- **Same result everywhere.** The local time zone doesn't matter.
- **Small.** jiff is the only dependency, without its time zone support.

</For>

## Next steps

<Cards>
<Card title="Installation" icon="installation" to="/installation">Add the package and run your first query.</Card>
<Card title="Playground" icon="playground" to="/playground">Try TypeScript queries in the browser and see them on a calendar.</Card>
<Card title="Find dates" icon="find" to="/guide/find-dates">Get every date, the first, the last, or a count.</Card>
<Card title="Build a schedule" icon="schedule" to="/guide/build-a-schedule">Repeat a date for installments, payroll and subscriptions.</Card>
<Card title="Add to a calendar" icon="calendar" to="/guide/add-to-a-calendar">Save a schedule as a file that calendar apps can open.</Card>
<Card title="Split into billing periods" icon="billing" to="/guide/split-into-billing-periods">Get the start, end and length of each period.</Card>
<Card title="Work out due dates" icon="invoice" to="/guide/work-out-due-dates">Find when an invoice has to be paid.</Card>
<Card title="Count working days" icon="working" to="/guide/count-working-days">Find the date five working days from now.</Card>
<Card title="API" icon="api" to="/reference/api">Every method and what it returns.</Card>
</Cards>
