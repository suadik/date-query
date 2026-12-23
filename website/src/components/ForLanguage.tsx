import type { ReactNode } from 'react'
import type { Language } from '../language'

/** Part of a page that is only for one language. */
export function For({ lang, children }: { lang: Language, children: ReactNode }) {
  return <div data-for={lang}>{children}</div>
}

/** A piece of code inside a sentence or table that is written differently in each language. */
export function Code({ ts, rust }: { ts: string, rust: string }) {
  return (
    <>
      <code data-for="typescript">{ts}</code>
      <code data-for="rust">{rust}</code>
    </>
  )
}
