import { type PrismTheme, themes } from 'prism-react-renderer'

/** GitHub's light colours, on the code blocks' own background. */
export const light: PrismTheme = {
  plain: { color: '#24292f', backgroundColor: 'transparent' },
  styles: [
    { types: ['comment'], style: { color: '#6e7781' } },
    { types: ['keyword', 'operator'], style: { color: '#cf222e' } },
    { types: ['string'], style: { color: '#0a3069' } },
    { types: ['number', 'boolean', 'constant'], style: { color: '#0550ae' } },
    { types: ['function', 'method'], style: { color: '#0969da' } },
  ],
}

/** VS Code's dark colours, on the code blocks' own background. */
export const dark: PrismTheme = {
  ...themes.vsDark,
  plain: { color: '#d4d4d4', backgroundColor: 'transparent' },
}
