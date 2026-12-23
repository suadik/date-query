import Link from '@docusaurus/Link'
import dq from 'dates-query'
import type { ReactNode } from 'react'
import { runQuery } from '../runQuery'
import DateCalendar from './DateCalendar'
import styles from './LiveExample.module.css'

interface Props {
  query: string
  /** Also show the dates on a calendar. The query must return a list. */
  calendar?: boolean
  children: ReactNode
}

/** A query with its result underneath. The code blocks come from liveExamples.ts. */
export default function LiveExample({ query, calendar, children }: Props) {
  return (
    <div className={`code-frame ${styles.example}`}>
      <div className={`code-frame-bar ${styles.bar}`}>
        <span>Query</span>
        <Link to={`/playground?q=${encodeURIComponent(query)}`}>Try it</Link>
      </div>
      {children}
      {calendar && (
        <div className={styles.calendar}>
          <DateCalendar dates={runQuery(query, dq) as string[]} />
        </div>
      )}
    </div>
  )
}
