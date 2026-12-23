import styles from './DateCalendar.module.css'

const MAX_MONTHS = 24

/** Months since year 0. */
const monthNumber = (date: string) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1

function Month({ number, matches }: { number: number, matches: Set<string> }) {
  const year = String(Math.floor(number / 12)).padStart(4, '0')
  const prefix = `${year}-${String(number % 12 + 1).padStart(2, '0')}-`

  const first = new Date(`${prefix}01T00:00:00Z`)
  const last = new Date(first)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)

  return (
    <div className={styles.month}>
      <strong>{first.toLocaleDateString('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' })}</strong>
      <div className={styles.days}>
        {[...'SMTWTFS'].map((name, index) => <span key={`name-${index}`}>{name}</span>)}
        {Array.from({ length: last.getUTCDate() }, (_, index) => (
          <span
            key={index}
            className={matches.has(prefix + String(index + 1).padStart(2, '0')) ? styles.match : undefined}
            style={index === 0 ? { gridColumn: first.getUTCDay() + 1 } : undefined}
          >
            {index + 1}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Every month from the first date to the last, with the dates marked. */
export default function DateCalendar({ dates }: { dates: string[] }) {
  if (dates.length === 0) {
    return null
  }
  const start = monthNumber(dates[0])
  const total = monthNumber(dates[dates.length - 1]) - start + 1
  const matches = new Set(dates)

  return (
    <div className={styles.months} aria-hidden="true">
      {Array.from({ length: Math.min(total, MAX_MONTHS) }, (_, index) => (
        <Month key={start + index} number={start + index} matches={matches} />
      ))}
      {total > MAX_MONTHS && <p>The calendar shows the first {MAX_MONTHS} of {total} months.</p>}
    </div>
  )
}
