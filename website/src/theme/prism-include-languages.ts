import type * as PrismNamespace from 'prismjs'

/** Adds the language of Rust results. A date is one token there, so a long result never wraps inside it. */
export default function prismIncludeLanguages(Prism: typeof PrismNamespace): void {
  Prism.languages['rust-result'] = Prism.languages.extend('rust', {})
  Prism.languages.insertBefore('rust-result', 'number', {
    date: { pattern: /\b\d{4}-\d{2}-\d{2}\b/, alias: 'number' },
  })
}
