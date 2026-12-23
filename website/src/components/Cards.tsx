import Link from '@docusaurus/Link'
import type { ReactNode } from 'react'
import styles from './Cards.module.css'
import Icon, { type IconName } from './Icon'

export function Cards({ children }: { children: ReactNode }) {
  return <div className={styles.cards}>{children}</div>
}

interface CardProps {
  title: string
  icon: IconName
  to: string
  children: ReactNode
}

/** A link to another page, with a line on what is there. */
export function Card({ title, icon, to, children }: CardProps) {
  return (
    <Link className={styles.card} to={to}>
      <Icon name={icon} size={24} />
      <strong>{title}</strong>
      <span>{children}</span>
    </Link>
  )
}
