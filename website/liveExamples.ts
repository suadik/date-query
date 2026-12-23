import dq from 'dates-query'
import rustResults from './rust-examples/results.json'
import type { Language } from './src/language'
import { formatResult, runQuery } from './src/runQuery'

/** The parts of a Markdown syntax tree that are used here. */
interface Node {
  type: string
  lang?: string
  meta?: string | null
  value?: string
  name?: string
  attributes?: { type: 'mdxJsxAttribute', name: string, value: string | null }[]
  children?: Node[]
}

const isExample = (node: Node | undefined, lang: string) =>
  node?.type === 'code' && node.lang === lang && Boolean(node.meta?.startsWith('run'))

function runExample(query: string): Node {
  try {
    return { type: 'code', lang: 'js', value: formatResult(runQuery(query, dq)) }
  } catch (error) {
    return { type: 'code', lang: 'text', value: `Error: ${(error as Error).message}` }
  }
}

function findRustResult(query: string): Node {
  const result = (rustResults as Record<string, string>)[query]
  if (result === undefined) {
    throw new Error(`This Rust example has no saved result. Run "npm run rust-examples" in website/.\n\n${query}`)
  }
  return { type: 'code', lang: result.startsWith('Error: ') ? 'text' : 'rust-result', value: result }
}

function forLanguage(language: Language, code: Node, result: Node): Node {
  return {
    type: 'mdxJsxFlowElement',
    name: 'For',
    attributes: [{ type: 'mdxJsxAttribute', name: 'lang', value: language }],
    children: [{ ...code, meta: null }, result],
  }
}

/**
 * Adds the real result under every example. An example is a `js run` block with its Rust version right after it:
 *
 *     ```js run
 *     dq.get.first('mon').in('sep 2026')
 *     ```
 *
 *     ```rust run
 *     dq::first("mon").within("sep 2026")?
 *     ```
 *
 * With `js run calendar`, it also shows the dates on a calendar.
 *
 * The npm package runs while the site is built. The Rust results come from rust-examples/results.json, which
 * `npm run rust-examples` makes by running the crate, so building the site doesn't need Rust.
 */
export default function liveExamples() {
  return function transform(parent: Node): void {
    if (!parent.children) {
      return
    }
    const children: Node[] = []
    for (let index = 0; index < parent.children.length; index++) {
      const node = parent.children[index]
      if (!isExample(node, 'js')) {
        transform(node)
        children.push(node)
        continue
      }
      const query = node.value ?? ''
      const rust = parent.children[++index]
      if (!isExample(rust, 'rust')) {
        throw new Error(`This example needs a "rust run" block right after it.\n\n${query}`)
      }
      children.push({
        type: 'mdxJsxFlowElement',
        name: 'LiveExample',
        attributes: [
          { type: 'mdxJsxAttribute', name: 'query', value: query },
          ...node.meta === 'run calendar' ? [{ type: 'mdxJsxAttribute' as const, name: 'calendar', value: null }] : [],
        ],
        children: [
          forLanguage('typescript', node, runExample(query)),
          forLanguage('rust', rust, findRustResult(rust.value ?? '')),
        ],
      })
    }
    parent.children = children
  }
}
