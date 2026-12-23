import useIsBrowser from '@docusaurus/useIsBrowser'
import type { Props } from '@theme/ColorModeToggle'
import { Monitor, Moon, Sun } from 'lucide-react'
import styles from './styles.module.css'

const MODES = [
  { value: null, label: 'Use system theme', Shape: Monitor },
  { value: 'light', label: 'Use light theme', Shape: Sun },
  { value: 'dark', label: 'Use dark theme', Shape: Moon },
] as const

/** One button for each theme, instead of one button that steps through them. */
export default function ColorModeToggle({ value, onChange }: Props) {
  const isBrowser = useIsBrowser()
  return (
    <div className={styles.toggle} role="group" aria-label="Theme">
      {MODES.map(({ value: mode, label, Shape }) => (
        <button
          key={label}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={isBrowser && value === mode}
          disabled={!isBrowser}
          onClick={() => onChange(mode)}
        >
          <Shape size={13} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
