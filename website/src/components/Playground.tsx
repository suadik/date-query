import { useLocation } from '@docusaurus/router'
import dq, { type BillingPeriod, type PeriodShare, type ScheduledDate } from 'dates-query'
import { useEffect, useMemo, useState } from 'react'
import { formatResult, runQuery } from '../runQuery'
import DateCalendar from './DateCalendar'
import styles from './Playground.module.css'

const PRESETS = [
  { label: 'Last Friday', query: "dq.get.last('fri').in('dec 2026')" },
  { label: 'Working days', query: "dq.get.count('weekday')\n  .except(['2026-12-24', '2026-12-25'])\n  .in('dec 2026')" },
  { label: 'Summer weekends', query: "dq.get.all('weekend')\n  .from('jun 2026').to('aug 2026')" },
  { label: 'Installments', query: "dq.schedule({ start: '2027-01-31', every: 'month', count: 6 })\n  .holidays(['2027-05-31'])\n  .moveTo('next working day')\n  .list()" },
  { label: 'Next payment', query: "dq.schedule({ start: '2027-01-31', every: 'month', count: 12 })\n  .moveTo('next working day')\n  .next('2027-02-10')" },
  { label: 'Calendar file', query: "dq.schedule({ start: '2027-01-31', every: 'month', count: 3 })\n  .moveTo('next working day')\n  .toCalendar({ title: 'Installment {n} of {count}' })" },
  { label: 'Payday', query: "dq.schedule({ start: '2027-01-01', every: 'month', on: 'last fri', count: 12 })\n  .list()" },
  { label: 'Billing periods', query: "dq.billingPeriods({ start: '2027-01-15', every: 'month', count: 6 })\n  .list()" },
  { label: 'Part-period charge', query: "dq.billingPeriods({ start: '2027-01-01', every: 'month', count: 3 })\n  .share({ from: '2027-01-22' })" },
  { label: 'Invoice due date', query: "dq.paymentTerms('30 days')\n  .moveTo('next working day')\n  .dueDate('2027-01-15')" },
  { label: 'Five working days', query: "dq.workingDays()\n  .holidays(['2026-12-25'])\n  .add('2026-12-23', 5)" },
  { label: 'Last Friday of a quarter', query: "dq.get.last('fri').in('q1 2027')" },
  { label: 'Financial year', query: "dq.financialYear({ startsIn: 'april' })\n  .get.last('fri').in('q1 2027')" },
  { label: 'UK tax year', query: "dq.financialYear({ startsOn: '6 april' })\n  .get.last('fri').in('q1 2027')" },
  { label: 'Yearly holidays', query: "dq.workingDays()\n  .holidays(['25 dec', '1 jan', 'good friday', 'easter monday'])\n  .next('2027-03-25')" },
  { label: 'Friday and Saturday weekend', query: "dq.withWeekend(['fri', 'sat'])\n  .get.all('weekend').in('mar 2026')" },
]
const MAX_LISTED = 400

interface Answer {
  summary: string
  output: string
  dates: string[]
}

const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

const isScheduled = (value: unknown): value is ScheduledDate => typeof value === 'object' && value !== null && 'due' in value

const isPeriod = (value: unknown): value is BillingPeriod => typeof value === 'object' && value !== null && 'end' in value

const isShare = (value: unknown): value is PeriodShare => typeof value === 'object' && value !== null && 'of' in value

const isCalendarFile = (value: unknown) => typeof value === 'string' && value.startsWith('BEGIN:VCALENDAR')

/** The date to draw for an item in a result. A billing period is drawn on the day it starts. */
const dateOf = (item: unknown) => isScheduled(item) ? item.date : isPeriod(item) ? item.start : item

function summarize(value: unknown): string {
  if (Array.isArray(value)) {
    if (isPeriod(value[0])) {
      return value.length === 1 ? '1 period' : `${value.length} periods, shown by their first day`
    }
    return value.length === 0 ? 'No dates match' : value.length === 1 ? '1 date' : `${value.length} dates`
  }
  if (isScheduled(value)) {
    return summarize(value.date)
  }
  if (isShare(value)) {
    return `${value.days} of ${value.of} days`
  }
  if (isCalendarFile(value)) {
    return 'The text of an .ics file'
  }
  if (isDate(value)) {
    return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', {
      timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    })
  }
  return value === undefined ? 'No date matches' : String(value)
}

/** What to add to a query that stops at an object. */
function howToFinish(value: object): string {
  if ('list' in value) {
    return 'toCalendar' in value ? 'End it with .list(), .next(...) or .toCalendar(...)' : 'End it with .list() or .share(...)'
  }
  if ('dueDate' in value) {
    return 'End it with .dueDate(...)'
  }
  if ('isWorkingDay' in value) {
    return 'End it with .add(...), .next(...), .previous(...) or .isWorkingDay(...)'
  }
  return 'End it with .in(...) or .from(...).to(...)'
}

function answerQuery(query: string): Answer {
  if (!query.trim()) {
    return { summary: 'Type a query', output: "dq.get.all('tue').in('mar 2026')", dates: [] }
  }
  try {
    const value = runQuery(query, dq)
    if (typeof value === 'object' && !Array.isArray(value) && !isScheduled(value) && !isShare(value)) {
      return { summary: 'Finish the query', output: howToFinish(value!), dates: [] }
    }
    // A count has no dates of its own, so draw the ones that were counted.
    const drawn = typeof value === 'number' ? runQuery(query, dq, true) : value
    return {
      summary: summarize(value),
      output: formatResult(value, MAX_LISTED),
      dates: [drawn].flat().map(dateOf).filter(isDate),
    }
  } catch (error) {
    const { name, message } = error as Error
    return {
      summary: 'This query has a mistake',
      output: `${name === 'QueryError' ? 'Error' : name}: ${message}`,
      dates: [],
    }
  }
}

export default function Playground() {
  const [query, setQuery] = useState("dq.get.all(['tue', 'thu']).in('2026')")
  const answer = useMemo(() => answerQuery(query), [query])

  // "Try it" links carry their query in the address. It is read after the first render,
  // because the page is built without one.
  const { search } = useLocation()
  useEffect(() => {
    const linked = new URLSearchParams(search).get('q')
    if (linked) {
      setQuery(linked)
    }
  }, [search])

  return (
    <>
      <div className={styles.presets} role="group" aria-label="Sample queries">
        {PRESETS.map(preset => (
          <button key={preset.label} type="button" onClick={() => setQuery(preset.query)}>{preset.label}</button>
        ))}
      </div>

      <div className={styles.playground}>
        <textarea
          id="query"
          value={query}
          onChange={event => setQuery(event.target.value)}
          rows={Math.max(3, query.split('\n').length)}
          aria-label="Query"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
        />
        <div className={styles.answer}>
          <p role="status">{answer.summary}</p>
          <DateCalendar dates={answer.dates} />
        </div>
        <pre tabIndex={0} aria-label="Result">{answer.output}</pre>
      </div>
    </>
  )
}
