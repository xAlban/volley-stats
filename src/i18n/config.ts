// ---- Supported UI languages ----
export const LOCALES = ['en', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

// ---- 'auto' = follow the browser language ----
export type LocalePreference = Locale | 'auto'

// ---- Cookie holding the preference: read on the server, so the first
//      render is already in the right language (no UI twitch) ----
export const LOCALE_COOKIE = 'NEXT_LOCALE'
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale)
}

export function isLocalePreference(value: unknown): value is LocalePreference {
  return value === 'auto' || isLocale(value)
}

// ---- Pick the first supported language of an Accept-Language header ----
export function localeFromAcceptLanguage(header: string | null): Locale {
  if (!header) return DEFAULT_LOCALE
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=')
      return { lang: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 }
    })
    .sort((a, b) => b.q - a.q)
  return ranked.map((r) => r.lang).find(isLocale) ?? DEFAULT_LOCALE
}
