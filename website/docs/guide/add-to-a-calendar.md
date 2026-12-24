---
description: "Save a schedule as an .ics file that opens in Google Calendar, Outlook and Apple Calendar."
---

# Add to a calendar

Turn any [schedule](./build-a-schedule.md) into the text of an `.ics` file, which calendar apps can open. Finish it with <Code ts=".toCalendar()" rust=".to_calendar()" /> instead of `.list()`.

<For lang="typescript">

```js
const file = dq.schedule({
  start: '2027-01-31',
  every: 'month',
  count: 3,
})
  .moveTo('next working day')
  .toCalendar({ title: 'Installment {n} of {count}' })
```

</For>

<For lang="rust">

```rust
let file = dq::schedule("2027-01-31", "month", 3)
    .move_to(dq::WorkingDay::Next)
    .to_calendar("Installment {n} of {count}")?;
```

</For>

Each date is an all-day event. This is the first of the three:

```text
BEGIN:VEVENT
UID:2027-01-31-1-e73989f2@dates-query
DTSTAMP:20261224T120000Z
DTSTART;VALUE=DATE:20270201
SUMMARY:Installment 1 of 3
DESCRIPTION:Due 31 Jan 2027\, moved to the next working day
TRANSP:TRANSPARENT
END:VEVENT
```

In the title, `{n}` is the number of the event and `{count}` is how many there are. The description is only there when the date moved. The events don't mark the day as busy.

## Save or send the file

<For lang="typescript">

In Node.js, write it to a file:

```js
const { writeFileSync } = require('node:fs')

writeFileSync('installments.ics', file)
```

In a browser, offer it as a download:

```js
const link = document.createElement('a')
link.href = URL.createObjectURL(
  new Blob([file], { type: 'text/calendar' }),
)
link.download = 'installments.ics'
link.click()
```

</For>

<For lang="rust">

```rust
std::fs::write("installments.ics", file)?;
```

</For>

From a web server, send it with the content type `text/calendar; charset=utf-8`.

## Add a reminder

Remind people some days before each date, at 9 in the morning. Use <Code ts="'0 days'" rust="0" /> for the morning of the day itself.

<For lang="typescript">

```js
dq.schedule({ start: '2027-01-31', every: 'month', count: 3 })
  .toCalendar({ title: 'Rent', reminder: '1 day' })
```

</For>

<For lang="rust">

```rust
dq::schedule("2027-01-31", "month", 3)
    .to_calendar(dq::CalendarEvent::new("Rent").reminder(1))?
```

</For>

:::note

Some calendar apps ignore reminders in files you import, and use their own settings instead.

:::

## Several schedules in one calendar

Calendars tell events apart by an id, which comes from the title and the due date. Two schedules with the same title and dates would look like one, so give each its own `id`, such as an order number.

<For lang="typescript">

```js
dq.schedule({ start: '2027-01-31', every: 'month', count: 3 })
  .toCalendar({ title: 'Installment {n} of {count}', id: 'order-1042' })
```

</For>

<For lang="rust">

```rust
let event = dq::CalendarEvent::new("Installment {n} of {count}").id("order-1042");

dq::schedule("2027-01-31", "month", 3).to_calendar(event)?
```

</For>

## When the schedule changes

The file is a snapshot, so events that are already in a calendar don't change by themselves. Make a new file and import it again. Some apps then update the events and others add them twice, so it is safest to delete the old ones first.
