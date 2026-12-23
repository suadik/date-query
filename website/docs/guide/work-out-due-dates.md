---
description: "Turn payment terms such as 30 days into the date an invoice is due, on a working day."
---

# Work out due dates

Set your payment terms once with <Code ts="dq.paymentTerms()" rust="dq::payment_terms()" />, then ask for the due date of each invoice.

```js run
dq.paymentTerms('30 days').dueDate('2027-01-15')
```

```rust run
dq::payment_terms("30 days").due_date("2027-01-15")?
```

These are calendar days, counted from the day after the invoice. For terms in working days, [count working days](./count-working-days.md).

## From the end of the month

Many companies count from the end of the month the invoice is in. An invoice from 15 January then has 30 days from 31 January.

```js run
dq.paymentTerms('30 days from month end')
  .dueDate('2027-01-15')
```

```rust run
dq::payment_terms("30 days from month end")
    .due_date("2027-01-15")?
```

For invoices due on the last day of their own month, use <Code ts="'0 days from month end'" rust='"0 days from month end"' />.

## Land on a working day

Due dates stay where they fall until you move them. The first example is due on a Sunday, and this moves it past the weekend and a holiday.

```js run
dq.paymentTerms('30 days')
  .holidays('2027-02-15')
  .moveTo('next working day')
  .dueDate('2027-01-15')
```

```rust run
dq::payment_terms("30 days")
    .holidays("2027-02-15")
    .move_to(dq::WorkingDay::Next)
    .due_date("2027-01-15")?
```

Moving works as it does in [a schedule](./build-a-schedule.md#loan-repayments), so you can move dates back or keep them in the same month.

## Reuse your terms

Keep the terms in a variable and use them for every invoice.

```js run
const terms = dq.paymentTerms('14 days')
  .holidays(['2026-12-25', '2027-01-01'])
  .moveTo('next working day')

terms.dueDate('2026-12-18')
```

```rust run
let terms = dq::payment_terms("14 days")
    .holidays(["2026-12-25", "2027-01-01"])
    .move_to(dq::WorkingDay::Next);

terms.due_date("2026-12-18")?
```

## A different weekend

Due dates use the weekend set by [<Code ts="withWeekend()" rust="with_weekend()" />](./choose-days.md#a-different-weekend).

```js run
dq.withWeekend(['fri', 'sat'])
  .paymentTerms('30 days')
  .moveTo('next working day')
  .dueDate('2027-01-06')
```

```rust run
dq::with_weekend(["fri", "sat"])?
    .payment_terms("30 days")
    .move_to(dq::WorkingDay::Next)
    .due_date("2027-01-06")?
```
