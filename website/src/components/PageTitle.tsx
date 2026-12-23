import { useDoc, useSidebarBreadcrumbs } from '@docusaurus/plugin-content-docs/client'
import type { ReactNode } from 'react'
import LanguageSwitch from './LanguageSwitch'

/**
 * A page's title, with its sidebar group above and its description underneath. Pages about one language set
 * `single_language` to leave out the switch.
 */
export default function PageTitle({ children }: { children?: ReactNode }) {
  const { frontMatter } = useDoc()
  const { single_language: singleLanguage } = frontMatter as { single_language?: boolean }
  const group = useSidebarBreadcrumbs()?.find(item => item.type === 'category')
  return (
    <header className="page-title">
      <div className="page-title-top">
        {group && <p className="page-group">{group.label}</p>}
        {!singleLanguage && <LanguageSwitch className="page-language" />}
      </div>
      <h1>{children}</h1>
      <p className="page-description">{frontMatter.description}</p>
    </header>
  )
}
