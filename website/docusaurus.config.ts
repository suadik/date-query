import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type * as Preset from '@docusaurus/preset-classic'
import type { Config } from '@docusaurus/types'
import type { PluginOptions as SearchOptions } from '@easyops-cn/docusaurus-search-local'
import liveExamples from './liveExamples'
import * as prismThemes from './src/prismThemes'

const { version } = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf8'))
const repo = 'https://github.com/suadik/date-query'

const config: Config = {
  title: 'dates-query',
  tagline: 'Query dates like a database',
  favicon: 'img/logo.svg',
  future: { v4: true, faster: true },

  url: 'https://suadik.github.io',
  baseUrl: '/date-query/',
  organizationName: 'suadik',
  projectName: 'date-query',
  trailingSlash: false,
  customFields: { version },

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  presets: [
    ['classic', {
      docs: {
        routeBasePath: '/',
        sidebarPath: './sidebars.ts',
        editUrl: `${repo}/edit/master/website/`,
        beforeDefaultRemarkPlugins: [liveExamples],
      },
      blog: false,
      theme: { customCss: './src/css/custom.css' },
    } satisfies Preset.Options],
  ],

  themes: [
    ['@easyops-cn/docusaurus-search-local', {
      hashed: true,
      docsRouteBasePath: '/',
      indexBlog: false,
      highlightSearchTermsOnTargetPage: true,
      ignoreCssSelectors: ['.code-frame-bar'],
    } satisfies Partial<SearchOptions>],
  ],

  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: 'dates-query',
      logo: { alt: '', src: 'img/logo.svg' },
      items: [
        { to: '/', label: 'Documentation', activeBaseRegex: '/date-query/($|installation|guide/)' },
        { to: '/reference/api', label: 'Reference', activeBasePath: '/reference/' },
        { to: '/playground', label: 'Playground' },
        { href: `${repo}/blob/master/CHANGELOG.md`, label: 'Changelog' },
        { href: 'https://www.npmjs.com/package/dates-query', label: 'npm' },
      ].map(item => ({ ...item, position: 'left' as const })),
    },
    prism: { theme: prismThemes.light, darkTheme: prismThemes.dark },
  } satisfies Preset.ThemeConfig,
}

export default config
