import Link from '@docusaurus/Link'
import { isActiveSidebarItem } from '@docusaurus/plugin-content-docs/client'
import Icon, { type IconName } from '@site/src/components/Icon'
import type { Props } from '@theme/DocSidebarItem/Link'
import clsx from 'clsx'

/** A page in the sidebar, with the icon set for it in sidebars.ts. */
export default function DocSidebarItemLink({ item, onItemClick, activePath }: Props) {
  const isActive = isActiveSidebarItem(item, activePath)
  const icon = item.customProps?.icon as IconName | undefined
  return (
    <li className="menu__list-item">
      <Link
        className={clsx('menu__link', isActive && 'menu__link--active')}
        aria-current={isActive ? 'page' : undefined}
        to={item.href}
        onClick={onItemClick ? () => onItemClick(item) : undefined}
      >
        {icon && <Icon name={icon} />}
        {item.label}
      </Link>
    </li>
  )
}
