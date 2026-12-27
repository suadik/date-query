---
description: "Find the date a number of working days away, for invoices, deliveries and support deadlines."
---

# Count working days

<Code ts="dq.workingDays()" rust="dq::working_days()" /> counts in days that are not on a weekend. Add your holidays with `.holidays()`.

## Add working days

Counting starts on the day after, so an invoice sent on 23 December with five working days to pay is due on the 31st.

```js run
dq.workingDays()
  .holidays('2026-12-25')
  .add('2026-12-23', 5)
```

```rust run
dq::working_days()
    .holidays("2026-12-25")
    .add("2026-12-23", 5)?
```

Use a negative number to count back, such as the last day to order for a delivery.

```js run
dq.workingDays()
  .holidays('2026-12-25')
  .add('2026-12-31', -5)
```

```rust run
dq::working_days()
    .holidays("2026-12-25")
    .add("2026-12-31", -5)?
```

For terms in calendar days, such as 30 days, [work out due dates](./work-out-due-dates.md) instead.

## Next or previous working day

```js run
dq.workingDays()
  .holidays('2026-12-25')
  .next('2026-12-24')
```

```rust run
dq::working_days()
    .holidays("2026-12-25")
    .next("2026-12-24")?
```

```js run
dq.workingDays().previous('2026-12-28')
```

```rust run
dq::working_days().previous("2026-12-28")?
```

These never return the date you pass, even when it is a working day.

## Check a date

```js run
dq.workingDays()
  .holidays('2026-12-25')
  .isWorkingDay('2026-12-25')
```

```rust run
dq::working_days()
    .holidays("2026-12-25")
    .is_working_day("2026-12-25")?
```

## Count between two dates

Use a query for this. It includes both ends.

```js run
dq.get.count('weekday')
  .except('2026-12-25')
  .from('2026-12-23').to('2026-12-31')
```

```rust run
dq::count("weekday")
    .except("2026-12-25")
    .from("2026-12-23")
    .to("2026-12-31")?
```

## Reuse your holidays

dates-query has no built-in list of public holidays, because they differ by country. Set up your own once and use it for every date. Holidays [on the same day every year](./leave-out-dates.md#every-year) or [around Easter](./leave-out-dates.md#easter-holidays) don't need a year.

```js run
const work = dq.workingDays().holidays(['25 dec', '1 jan', 'good friday', 'easter monday'])

work.add('2026-12-30', 3)
```

```rust run
let work = dq::working_days().holidays(["25 dec", "1 jan", "good friday", "easter monday"]);

work.add("2026-12-30", 3)?
```

## A different weekend

Working days use the weekend set by [<Code ts="withWeekend()" rust="with_weekend()" />](./choose-days.md#a-different-weekend).

```js run
dq.withWeekend(['fri', 'sat'])
  .workingDays()
  .next('2026-12-24')
```

```rust run
dq::with_weekend(["fri", "sat"])?
    .working_days()
    .next("2026-12-24")?
```
