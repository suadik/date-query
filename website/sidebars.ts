import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'
import type { IconName } from './src/components/Icon'

const page = (id: string, icon: IconName) => ({ type: 'doc' as const, id, customProps: { icon } })

const sidebars: SidebarsConfig = {
  docs: [
    {
      type: 'category',
      label: 'Getting started',
      collapsible: false,
      items: [
        page('introduction', 'introduction'),
        page('installation', 'installation'),
        page('playground', 'playground'),
      ],
    },
    {
      type: 'category',
      label: 'Guide',
      collapsible: false,
      items: [
        page('guide/find-dates', 'find'),
        page('guide/choose-days', 'days'),
        page('guide/choose-a-period', 'period'),
        page('guide/leave-out-dates', 'except'),
        page('guide/build-a-schedule', 'schedule'),
        page('guide/add-to-a-calendar', 'calendar'),
        page('guide/split-into-billing-periods', 'billing'),
        page('guide/work-out-due-dates', 'invoice'),
        page('guide/count-working-days', 'working'),
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      collapsible: false,
      items: [
        page('reference/api', 'api'),
        page('reference/accepted-input', 'input'),
        page('reference/errors', 'errors'),
        page('reference/typescript', 'typescript'),
        page('reference/rust', 'rust'),
      ],
    },
  ],
}

export default sidebars
