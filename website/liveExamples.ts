import dq from 'dates-query'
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

function runExample(query: string): Node {
  try {
    return { type: 'code', lang: 'js', value: formatResult(runQuery(query, dq)) }
  } catch (error) {
    return { type: 'code', lang: 'text', value: `Error: ${(error as Error).message}` }
  }
}

/**
 * Adds the real result under every code block marked with `run`:
 *
 *     ```js run
 *     dq.get.first('mon').in('sep 2026')
 *     ```
 *
 * With `run calendar`, it also shows the dates on a calendar.
 *
 * The library runs while the site is built, so the results always match the code.
 */
export default function liveExamples() {
  return function transform(parent: Node): void {
    if (!parent.children) {
      return
    }
    parent.children = parent.children.map(node => {
      if (node.type !== 'code' || !node.meta?.startsWith('run')) {
        transform(node)
        return node
      }
      const query = node.value ?? ''
      return {
        type: 'mdxJsxFlowElement',
        name: 'LiveExample',
        attributes: [
          { type: 'mdxJsxAttribute', name: 'query', value: query },
          ...node.meta === 'run calendar' ? [{ type: 'mdxJsxAttribute' as const, name: 'calendar', value: null }] : [],
        ],
        children: [{ ...node, meta: null }, runExample(query)],
      }
    })
  }
}
