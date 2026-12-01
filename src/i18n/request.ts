import { cookies, headers } from 'next/headers'
import { getRequestConfig } from 'next-intl/server'
import { isLocale, localeFromAcceptLanguage, LOCALE_COOKIE } from './config'

// ---- Locale: explicit choice (cookie) first, else the browser language ----
export default getRequestConfig(() =>
  Promise.all([cookies(), headers()]).then(([cookieStore, headerStore]) => {
    const preference = cookieStore.get(LOCALE_COOKIE)?.value
    const locale = isLocale(preference)
      ? preference
      : localeFromAcceptLanguage(headerStore.get('accept-language'))
    return import(`../../messages/${locale}.json`).then((messages) => ({
      locale,
      messages: messages.default,
    }))
  }),
)
