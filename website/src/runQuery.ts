import type { DateQuery } from 'dates-query'

/**
 * Runs the small part of JavaScript that queries need: strings, numbers, lists, `const` and method calls.
 * Text from the playground is never passed to eval().
 *
 * With `showCounted`, get.count() returns the dates it counted, so that they can be drawn.
 */
export function runQuery(source: string, dq: DateQuery, showCounted = false): unknown {
  const TOKEN = /\s+|\/\/[^\n]*|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\d+|[A-Za-z_$][\w$]*|[()[\].,;=])/y
  const tokens: string[] = []
  while (TOKEN.lastIndex < source.length) {
    const start = TOKEN.lastIndex
    const match = TOKEN.exec(source)
    if (!match) {
      throw new SyntaxError(/['"]/.test(source[start])
        ? 'a quote is not closed'
        : `the playground can't read "${source[start]}"`)
    }
    if (match[1]) {
      tokens.push(match[1])
    }
  }

  const variables = new Map<string, unknown>([['dq', dq]])
  const isName = (token?: string) => /^[A-Za-z_$]/.test(token || '')
  let position = 0

  function take(expected?: string): string {
    const token = tokens[position]
    if (expected && token !== expected) {
      throw new SyntaxError(`expected "${expected}" ${token ? `before "${token}"` : 'at the end'}`)
    }
    position++
    return token
  }

  function readList(close: string): unknown[] {
    const items: unknown[] = []
    while (tokens[position] !== close) {
      items.push(readValue())
      if (tokens[position] !== close) {
        take(position < tokens.length ? ',' : close)
      }
    }
    take(close)
    return items
  }

  function readValue(): unknown {
    const token = take()
    if (token === undefined) {
      throw new SyntaxError('the query is not finished')
    }
    if (/^['"]/.test(token)) {
      return token.slice(1, -1).replace(/\\(.)/g, '$1')
    }
    if (/^\d/.test(token)) {
      return Number(token)
    }
    if (token === '[') {
      return readList(']')
    }
    if (!isName(token)) {
      throw new SyntaxError(`unexpected "${token}"`)
    }
    if (!variables.has(token)) {
      throw new ReferenceError(`${token} is not defined`)
    }
    return readCalls(variables.get(token), token)
  }

  function readCalls(value: any, path: string): unknown {
    while (tokens[position] === '.') {
      take('.')
      const name = take()
      if (!isName(name)) {
        throw new SyntaxError(`expected a name after "${path}."`)
      }
      // Own properties only, so a query can't reach built-ins such as constructor.
      if (value === null || typeof value !== 'object' || Array.isArray(value) || !Object.hasOwn(value, name)) {
        throw new TypeError(`${path}.${name} is not part of dates-query`)
      }
      path += `.${name}`

      const member = value[showCounted && name === 'count' ? 'all' : name]
      if (typeof member !== 'function') {
        value = member
        continue
      }
      take('(')
      value = member(...readList(')'))
      path += '()'
    }
    return value
  }

  let result: unknown
  while (position < tokens.length) {
    if (tokens[position] === ';') {
      take(';')
    } else if (['const', 'let', 'var'].includes(tokens[position])) {
      take()
      const name = take()
      if (!isName(name)) {
        throw new SyntaxError('expected a name after const')
      }
      take('=')
      variables.set(name, readValue())
    } else {
      result = readValue()
    }
  }
  return result
}

/** Write a result the way it would look in JavaScript. */
export function formatResult(value: unknown, limit = Infinity): string {
  if (Array.isArray(value)) {
    const items = value.slice(0, limit).map(item => `'${item}'`)
    if (value.length > limit) {
      items.push(`... ${value.length - limit} more`)
    }
    return items.length ? `[ ${items.join(', ')} ]` : '[]'
  }
  return typeof value === 'string' ? `'${value}'` : String(value)
}
