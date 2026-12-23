import type { MouseEvent } from 'react'
import { type Language, LANGUAGES, setLanguage, useLanguage } from '../language'

/** Shows the whole site in TypeScript or Rust. custom.css marks the chosen button, so it is right from the first draw. */
export default function LanguageSwitch({ className }: { className: string }) {
  const current = useLanguage()

  function choose(event: MouseEvent<HTMLButtonElement>, language: Language) {
    // Text above can change height, so scroll by as much as the button moved to keep it under the pointer.
    const button = event.currentTarget
    const before = button.getBoundingClientRect().top
    setLanguage(language)
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' })
  }

  return (
    <div className={className} role="group" aria-label="Language">
      {LANGUAGES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          data-choose={value}
          aria-pressed={current === value}
          onClick={event => choose(event, value)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
