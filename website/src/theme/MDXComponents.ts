import MDXComponents from '@theme-original/MDXComponents'
import { Card, Cards } from '@site/src/components/Cards'
import { Code, For } from '@site/src/components/ForLanguage'
import LiveExample from '@site/src/components/LiveExample'
import PageTitle from '@site/src/components/PageTitle'
import Playground from '@site/src/components/Playground'

/** Components that every page can use without importing them. */
export default { ...MDXComponents, h1: PageTitle, Card, Cards, Code, For, LiveExample, Playground }
