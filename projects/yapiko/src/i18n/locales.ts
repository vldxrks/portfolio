export const localeNames = { uk: 'Українська', en: 'English', pl: 'Polski' } as const
export type Locale = keyof typeof localeNames
export const socialLocales: Record<Locale, string> = { uk: 'uk_UA', en: 'en_GB', pl: 'pl_PL' }
export type Localized = Record<Locale, string>

export const localized = (uk: string, en: string, pl: string): Localized => ({ uk, en, pl })

const storageKey = 'yapiko-kyiv-locale'
const previousStorageKey = 'nori-house-locale'

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && Object.hasOwn(localeNames, value)
}

export function loadLocale(): Locale {
  try {
    const saved = localStorage.getItem(storageKey) ?? localStorage.getItem(previousStorageKey)
    return isLocale(saved) ? saved : 'uk'
  } catch {
    return 'uk'
  }
}

export function saveLocale(locale: Locale) {
  try {
    localStorage.setItem(storageKey, locale)
  } catch {
    // Changing the language still works when browser storage is unavailable.
  }
}
