import { useDoc, useSidebarBreadcrumbs } from '@docusaurus/plugin-content-docs/client'
import type { ReactNode } from 'react'

/** A page's title, with its sidebar group above and its description underneath. */
export default function PageTitle({ children }: { children?: ReactNode }) {
  const { frontMatter } = useDoc()
  const group = useSidebarBreadcrumbs()?.find(item => item.type === 'category')
  return (
    <header className="page-title">
      {group && <p className="page-group">{group.label}</p>}
      <h1>{children}</h1>
      <p className="page-description">{frontMatter.description}</p>
    </header>
  )
}
