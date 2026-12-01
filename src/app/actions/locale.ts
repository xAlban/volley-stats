'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import {
  isLocalePreference,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LocalePreference,
} from '@/i18n/config'

// ---- Save the language preference: cookie (instant, read on the server)
//      and profile (follows the user to other devices). 'auto' is stored
//      as null in the profile ----
// ---- Server actions must be declared async; the body stays a promise chain ----
export async function setLocalePreference(preference: LocalePreference) {
  if (!isLocalePreference(preference))
    return Promise.reject(new Error('Unknown language'))

  return cookies()
    .then((cookieStore) => {
      cookieStore.set(LOCALE_COOKIE, preference, {
        path: '/',
        maxAge: LOCALE_COOKIE_MAX_AGE,
        sameSite: 'lax',
      })
      return createClient()
    })
    .then((supabase) =>
      supabase.auth.getUser().then(({ data: { user } }) => {
        // ---- Signed out (auth pages): the cookie is enough ----
        if (!user) return
        return supabase
          .from('profiles')
          .update({ locale: preference === 'auto' ? null : preference })
          .eq('id', user.id)
          .then(({ error }) => {
            // ---- The cookie is already set: the UI still switches ----
            if (error) console.error('Saving language failed:', error.message)
          })
      }),
    )
}
