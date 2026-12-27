# Date-Query
Date Query is a small Javascript library for querying dates. If you have ever considered range of dates to be a mini database, then **date-query** will help you query them and get you results just like SQL does.

Read the [documentation and try queries in the playground](https://suadik.github.io/date-query/).

# Installation
`npm i dates-query --save`

In Nodejs

``` 
const dq = require('dates-query') 
```

In TypeScript (types are included)

```
import dq = require('dates-query')
```

With `esModuleInterop` turned on, `import dq from 'dates-query'` also works.

**Without specifying any month**
``` 
const a = dq.get.all('tue').in('2020')

console.log(a)
[
  '2020-01-07', '2020-01-14', '2020-01-21',
  '2020-01-28', '2020-02-04', '2020-02-11',
  '2020-02-18', '2020-02-25', ...
]
```

**With month specific**
``` 
const a = dq.get.all('tue').in('mar 2020')

console.log(a)
[
  '2020-03-03',
  '2020-03-10',
  '2020-03-17',
  '2020-03-24',
  '2020-03-31'
]
```

**Year range without specifying any month**
``` 
const a = dq.get.all('tue').from('2019').to('2020')
```

**Year range, specifying beginning month**
``` 
const a = dq.get.all('tue').from('feb 2019').to('2020')
```

**Year range, specifying ending month**
``` 
const a = dq.get.all('tue').from('2019').to('mar 2020')
```

**Year range, specifying beginning and ending months**
``` 
const a = dq.get.all('tue').from('feb 2019').to('jun 2020')
```

**Range between exact dates**
```
const a = dq.get.all('tue').from('2020-03-10').to('2020-04-02')

console.log(a)
[ '2020-03-10', '2020-03-17', '2020-03-24', '2020-03-31' ]
```

Both ends are included. You can mix exact dates, months and years, such as `.from('2020-03-10').to('2021')`.

**Quarter or half-year**
```
dq.get.last('fri').in('q1 2027')       // '2027-03-26'
dq.get.count('mon').in('h1 2027')      // 26
```

Quarters and half-years follow the calendar, so `q1` is January to March, unless you use a financial year.

**Financial year**
```
const finance = dq.financialYear({ startsIn: 'april' })

finance.get.last('fri').in('q1 2027')  // '2027-06-25'
finance.get.count('fri').in(2027)      // 53, from April 2027 to March 2028
```

Years, half-years and quarters then start in that month, also in `.except()` and `.holidays()`. Named months, such as `'mar 2027'`, stay in their calendar year. Add `namedAfter: 'end'` when 2027 is the year that ends in 2027, such as July 2026 to June 2027.

For a year that starts on another day, such as the UK tax year, use `startsOn`:

```
const uk = dq.financialYear({ startsOn: '6 april' })

uk.get.last('fri').in('q1 2027')       // '2027-07-02', in 6 April to 5 July
```

**First, last or nth date**
```
dq.get.first('mon').in('sep 2026')     // '2026-09-07'
dq.get.last('fri').in('dec 2026')      // '2026-12-25'
dq.get.nth(2, 'tue').in('mar 2026')    // '2026-03-10'
```

These return `undefined` when there is no match, such as a fifth Tuesday in a month with four.

**Several days**
```
dq.get.all(['mon', 'wed']).in('mar 2026')
dq.get.all('weekday').in('mar 2026')   // Monday to Friday
dq.get.all('weekend').in('mar 2026')   // Saturday and Sunday
```

**Choose the weekend days**
```
const local = dq.withWeekend(['fri', 'sat'])

local.get.all('weekend').in('mar 2026')   // Friday and Saturday
local.get.all('weekday').in('mar 2026')   // Sunday to Thursday
```

`withWeekend()` returns a copy, so `dq` itself keeps Saturday and Sunday.

**Count dates**
```
dq.get.count('fri').in('2026')         // 52
```

**Leave out dates**
```
const holidays = ['2026-12-24', '2026-12-25']

dq.get.count('weekday').except(holidays).in('dec 2026')    // 21
dq.get.last('fri').except(holidays).in('dec 2026')         // '2026-12-18'
```

`.except()` works with every query and also accepts months, quarters, half-years and years. It goes before `.in()` or `.from()`.

**Holidays that come back every year**
```
const holidays = ['25 dec', '1 jan', 'good friday', 'easter monday']

dq.get.count('weekday').except(holidays).in(2027)          // 258
dq.workingDays().holidays(holidays).next('2027-03-25')     // '2027-03-30'
```

Leave out the year to repeat a day every year. Holidays that move with Easter work by name: `'maundy thursday'`, `'good friday'`, `'easter sunday'`, `'easter monday'`, `'ascension day'`, `'whit monday'` and `'corpus christi'`. They follow the Western date of Easter, not the Orthodox one.

These work in `.except()` and everywhere you add `.holidays()`. A holiday that falls on a weekend is not moved to a weekday, so add the replacement day yourself if your country has one.

# Schedules
Repeat a date for installments, payroll or subscriptions, and choose what happens on weekends and holidays.

```
dq.schedule({ start: '2027-01-31', every: 'month', count: 3 })
  .holidays(['2027-03-31'])
  .moveTo('next working day')
  .list()

[
  { due: '2027-01-31', date: '2027-02-01', moved: true },
  { due: '2027-02-28', date: '2027-03-01', moved: true },
  { due: '2027-03-31', date: '2027-04-01', moved: true }
]
```

- `every` is `'day'`, `'week'`, `'month'`, `'year'`, or several, such as `'2 weeks'`. A month without the day uses its last day.
- `.moveTo('previous working day')` moves dates back instead. Add `{ sameMonth: true }` to either direction to keep dates in their month.
- `.skipDaysOff()` drops weekends and holidays and adds dates at the end to keep the count. `.skipHolidays()` drops only holidays.
- With none of these, dates stay where they fall.

To repeat on a day of the week in each month, such as payday, use `on`:

```
dq.schedule({ start: '2027-01-01', every: 'month', on: 'last fri', count: 3 }).list()
// due 2027-01-29, 2027-02-26 and 2027-03-26
```

`on` takes `first`, `second`, `third`, `fourth` or `last`, then a day, `weekday` or `weekend`. The schedule begins on the first such day that is not before `start`.

To find the next payment, use `.next()`. It returns the first one after a date, or `undefined` when the schedule has ended:

```
const payments = dq.schedule({ start: '2027-01-31', every: 'month', count: 12 })
  .moveTo('next working day')

payments.next('2027-02-10')
// { due: '2027-02-28', date: '2027-03-01', moved: true }
```

The [schedule guide](https://suadik.github.io/date-query/guide/build-a-schedule) has more examples.

# Calendar files
Save a schedule as an `.ics` file, which opens in Google Calendar, Outlook and Apple Calendar. Each date is an all-day event.

```
const file = dq.schedule({ start: '2027-01-31', every: 'month', count: 3 })
  .moveTo('next working day')
  .toCalendar({ title: 'Installment {n} of {count}', reminder: '1 day' })

require('fs').writeFileSync('installments.ics', file)
```

- `reminder` is optional, and set for 9 in the morning. Some calendar apps ignore reminders in files you import.
- Add an `id`, such as `'order-1042'`, when several schedules go in one calendar. Otherwise a calendar can take two with the same title and dates for one.
- The file is a snapshot. If the schedule changes, make a new one.

# Billing periods
Get the start, end and number of days of each period, for subscriptions and part-period charges.

```
dq.billingPeriods({ start: '2027-01-15', every: 'month', count: 3 }).list()

[
  { start: '2027-01-15', end: '2027-02-14', days: 31 },
  { start: '2027-02-15', end: '2027-03-14', days: 28 },
  { start: '2027-03-15', end: '2027-04-14', days: 31 }
]
```

To charge for part of a period, use `.share()`. Pass `from` when a customer joins and `to` when they leave:

```
const monthly = dq.billingPeriods({ start: '2027-01-01', every: 'month', count: 3 })

monthly.share({ from: '2027-01-22' })
// { days: 10, of: 31, share: 0.3225806451612903 }

monthly.share({ to: '2027-02-07' })
// { days: 7, of: 28, share: 0.25 }
```

- Both dates count as days used, so `to` is the customer's last day.
- Multiply the price by `share`, then round the charge. The share itself is not rounded.
- A date outside the periods throws an `Error`. So do `from` and `to` in different periods.

# Invoice due dates
Set your payment terms once, then ask for the due date of each invoice.

```
const terms = dq.paymentTerms('30 days')
  .holidays(['2027-02-15'])
  .moveTo('next working day')

terms.dueDate('2027-01-15')        // '2027-02-16'
```

Use `'30 days from month end'` to count from the end of the month the invoice is in. Without `.moveTo()`, due dates stay where they fall.

# Working days
Count in working days for deliveries and support deadlines.

```
const work = dq.workingDays().holidays(['2026-12-25'])

work.add('2026-12-23', 5)          // '2026-12-31'
work.add('2026-12-31', -5)         // '2026-12-23'
work.next('2026-12-24')            // '2026-12-28'
work.previous('2026-12-28')        // '2026-12-24'
work.isWorkingDay('2026-12-25')    // false
```

Counting starts on the day after the date you pass. The weekend is Saturday and Sunday unless you choose others with `withWeekend()`.

# Accepted input
| Input | Examples |
| --- | --- |
| Day | `'tue'`, `'Tue'`, `'Tuesday'`, `'weekday'`, `'weekend'`, or a list such as `['mon', 'wed']` |
| Year | `'2020'`, `2020` |
| Half-year | `'h1 2020'`, `'H2 2020'` |
| Quarter | `'q1 2020'`, `'Q4 2020'` |
| Month | `'mar 2020'`, `'Mar 2020'`, `'March 2020'` |
| Date | `'2020-03-10'` |
| Yearly holiday, only in `.except()` and `.holidays()` | `'25 dec'`, `'25 December'`, `'good friday'` |

An invalid day, or a range that ends before it starts, throws an `Error`. A period that is not recognised matches nothing, except in `.except()` and `.holidays()`, where it throws an `Error`.

# Development
`npm install` sets up the project and `npm test` builds it and runs the tests. The tests need Node 22.18 or later.

The documentation site is in `website/` and uses [Docusaurus](https://docusaurus.io). Run `npm install` in the project, then `npm install` and `npm start` in `website/`. A code block marked `js run` shows its real result. The site is published each time `master` changes.
