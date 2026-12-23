---
slug: /
description: "Query dates like a database"
---

# Introduction

dates-query is a small library for TypeScript, JavaScript and Rust that finds dates by day of the week. Ask for every Tuesday in March, the last Friday of the year, or the working days between two dates.

```js run calendar
dq.get.all('tue').in('mar 2026')
```

```rust run
dq::all("tue").within("mar 2026")?
```

## How a query reads

Every query has three parts: what to get, which days, and when.

| Part | Options |
| --- | --- |
| [What to get](./guide/find-dates.md) | `all` `first` `last` `nth` `count` |
| [Which days](./guide/choose-days.md) | <Code ts="'tue'" rust='"tue"' /> <Code ts="['mon', 'wed']" rust='["mon", "wed"]' /> <Code ts="'weekday'" rust='"weekday"' /> <Code ts="'weekend'" rust='"weekend"' /> |
| [When](./guide/choose-a-period.md) | <Code ts=".in()" rust=".within()" /> or `.from().to()` |

You can also [leave out dates](./guide/leave-out-dates.md), such as holidays.

## Schedules

For payments, payroll and billing, [build a schedule](./guide/build-a-schedule.md) that repeats a date and moves it off weekends and holidays.

## Billing

For subscriptions, [split time into billing periods](./guide/split-into-billing-periods.md). For invoices, [work out due dates](./guide/work-out-due-dates.md) from terms such as 30 days.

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
<Card title="Build a schedule" icon="schedule" to="/guide/build-a-schedule">Repeat a date for loans, payroll and subscriptions.</Card>
<Card title="Split into billing periods" icon="billing" to="/guide/split-into-billing-periods">Get the start, end and length of each period.</Card>
<Card title="Work out due dates" icon="invoice" to="/guide/work-out-due-dates">Find when an invoice has to be paid.</Card>
<Card title="Count working days" icon="working" to="/guide/count-working-days">Find the date five working days from now.</Card>
<Card title="API" icon="api" to="/reference/api">Every method and what it returns.</Card>
</Cards>
