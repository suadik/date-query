import { useSyncExternalStore } from 'react'

export const LANGUAGES = [
  { value: 'typescript', label: 'TypeScript' },
  { value: 'rust', label: 'Rust' },
] as const

export type Language = typeof LANGUAGES[number]['value']

const STORAGE_KEY = 'language'
const listeners = new Set<() => void>()

/**
 * Runs in the page's head, so the reader's language is set before anything is drawn. A link can choose it with
 * ?lang=rust or ?lang=typescript.
 *
 * The language is an attribute on the root element, and custom.css hides the parts written for the other one.
 */
export const languageScript = `(function () {
  var language
  try {
    var url = new URL(location.href)
    language = url.searchParams.get('lang')
    if (language) {
      url.searchParams.delete('lang')
      history.replaceState(history.state, '', url)
      localStorage.setItem('${STORAGE_KEY}', language)
    } else {
      language = localStorage.getItem('${STORAGE_KEY}')
    }
  } catch (error) {}
  document.documentElement.dataset.language = language === 'rust' ? 'rust' : 'typescript'
})()`

/** The language the reader chose. It is TypeScript while the page is built. */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, readLanguage, () => 'typescript')
}

export function setLanguage(language: Language): void {
  document.documentElement.dataset.language = language
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Without storage, the choice lasts until the page is closed.
  }
  listeners.forEach(notify => notify())
}

function readLanguage(): Language {
  return document.documentElement.dataset.language === 'rust' ? 'rust' : 'typescript'
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
