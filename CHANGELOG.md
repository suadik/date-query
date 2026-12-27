# Changelog

## 1.8.0 (unreleased)

### Added

- Holidays that fall on the same day every year can be written once, without a year: `dq.workingDays().holidays(['25 dec', '1 jan'])`. It works in `.holidays()` and `.except()`.
- Holidays that move with Easter work by name, for any year: `.holidays(['good friday', 'easter monday'])`. The others are `'maundy thursday'`, `'easter sunday'`, `'ascension day'`, `'whit monday'` and `'corpus christi'`. They follow the Western date of Easter.
- Financial years can start on any day, such as the UK tax year: `dq.financialYear({ startsOn: '6 april' }).get.last('fri').in('q1 2027')`.

## 1.7.0 (2026-12-24)

### Added

- `.share()` works out how much of a billing period to charge for when a customer joins or leaves partway through it: `dq.billingPeriods({ start: '2027-01-01', every: 'month', count: 3 }).share({ from: '2027-01-22' })`.
- `dq.financialYear()` starts years, half-years and quarters in another month: `dq.financialYear({ startsIn: 'april' }).get.last('fri').in('q1 2027')`. With `namedAfter: 'end'`, a year is named after the calendar year it ends in.

## 1.6.0 (2026-12-24)

### Added

- `.toCalendar()` turns a schedule into the text of an `.ics` file, which opens in Google Calendar, Outlook and Apple Calendar: `dq.schedule({ start: '2027-01-31', every: 'month', count: 3 }).toCalendar({ title: 'Installment {n} of {count}' })`. It can add a reminder.
- `.next()` finds the next date in a schedule after any date, such as the next payment: `schedule.next('2027-02-10')`.

## 1.5.0 (2026-12-23)

### Added

- Schedules can repeat on a day of the week in each month, such as payday on the last Friday: `dq.schedule({ start: '2027-01-01', every: 'month', on: 'last fri', count: 12 })`.
- `dq.billingPeriods()` gives the start, end and number of days of each period, for subscriptions and part-month charges.
- `dq.paymentTerms()` works out when an invoice is due and can move it to a working day: `dq.paymentTerms('30 days').moveTo('next working day').dueDate('2027-01-15')`. Terms can also count from the end of the month: `'30 days from month end'`.

## 1.4.0 (2026-12-23)

### Added

- `dq.workingDays()` counts in working days: `dq.workingDays().holidays('2026-12-25').add('2026-12-23', 5)`. It also has `.next()`, `.previous()` and `.isWorkingDay()`, and uses the weekend set by `withWeekend()`.
- Quarters and half-years work wherever a month or year does: `get.last('fri').in('q1 2027')`, `get.count('mon').in('h1 2027')`.

## 1.3.0 (2026-12-23)

### Added

- `dq.schedule()` repeats a date every few days, weeks, months or years, for payments, payroll and billing: `dq.schedule({ start: '2027-01-31', every: 'month', count: 12 }).list()`. Shorter months use their last day.
- `.moveTo()` moves dates that fall on a weekend or holiday to the next or previous working day, and can keep them in the same month.
- `.skipDaysOff()` and `.skipHolidays()` drop those dates instead, and add dates at the end to keep the count.

## 1.2.0 (2026-12-23)

### Added

- `get.first()`, `get.last()` and `get.nth()` find one date: `get.last('fri').in('dec 2026')`. They return `undefined` when there is no match.
- `get.count()` counts the matching dates.
- Queries can match several days, `'weekday'` or `'weekend'`: `get.all(['mon', 'wed'])`.
- `withWeekend()` sets which days are the weekend, for countries where it is not Saturday and Sunday: `dq.withWeekend(['fri', 'sat'])`.
- `.except()` leaves out dates, months or years, such as holidays. A date that is not recognised throws an `Error`.

## 1.1.0 (2026-12-23)

### Added

- Days and months can be full names in any case: `all('Tuesday').in('March 2020')`.
- Ranges can start or end on an exact date: `from('2020-03-10').to('2020-04-02')`. `in()` also accepts one.
- Years can be numbers: `in(2020)`.

### Changed

- Invalid input throws a real `Error` with a message and a stack trace. It still has the `error` property, so existing handlers keep working.
- The messages for an invalid day, and for a period of the wrong type, are reworded to cover the new input.

## 1.0.2 (2026-12-23)

The package is rewritten in TypeScript. Existing `dq.get.all(...)` calls work as before.

### Fixed

- Results no longer depend on the local time zone. In American time zones, dates came from the wrong month or year.
- The last day of a month or range is no longer left out.
- Ranges that start with a year and end with a month (`from('2019').to('mar 2020')`) return the right day of the week, and no longer print to the console.
- Ranges no longer end too early or too late.

### Added

- TypeScript types.

### Changed

- moment is no longer a dependency.
- Years must have four digits. Undocumented formats such as `in('2020-03')`, which returned a full year of dates, now return an empty list.
- The code is published in `dist/`, so files such as `dates-query/utils/get-year` can no longer be loaded directly.
