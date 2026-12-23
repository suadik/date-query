// Runs every `rust run` example in the docs with the dates-query crate, and saves what they return in results.json.
// Needs Rust. Run it with `npm run rust-examples` after changing a Rust example or the crate version in Cargo.toml.

import { execFileSync } from 'node:child_process'
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const here = import.meta.dirname
const docs = join(here, '../docs')

const examples = new Set()
for (const file of globSync('**/*.{md,mdx}', { cwd: docs }).sort()) {
  for (const [, code] of readFileSync(join(docs, file), 'utf8').matchAll(/^```rust run\n(.*?)\n```$/gms)) {
    examples.add(code)
  }
}

const functions = [...examples].map((code, index) => `
fn example_${index}() -> Result<String, dq::Error> {
    let result = {
${code}
    };
    Ok(format!("{result:?}"))
}
`)

const program = `// Made by update.mjs.
use dates_query as dq;
${functions.join('')}
fn main() {
    let examples = [${functions.map((_, index) => `example_${index}`).join(', ')}];
    for example in examples {
        println!("{}", example().unwrap_or_else(|error| format!("Error: {error}")));
    }
}
`
mkdirSync(join(here, 'src'), { recursive: true })
writeFileSync(join(here, 'src/main.rs'), program)

const lines = execFileSync('cargo', ['run', '--quiet'], { cwd: here, encoding: 'utf8' }).trimEnd().split('\n')

/** Put each date of a schedule, and each billing period, on its own line. */
const layOut = result => /^\[(ScheduledDate|BillingPeriod) /.test(result)
  ? `[\n  ${result.slice(1, -1).replaceAll('}, ', '},\n  ')},\n]`
  : result

const results = Object.fromEntries([...examples].map((code, index) => [code, layOut(lines[index])]))
writeFileSync(join(here, 'results.json'), `${JSON.stringify(results, null, 2)}\n`)
console.log(`Saved the results of ${examples.size} Rust examples.`)
