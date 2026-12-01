import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from '@/i18n/config'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // ---- Refresh session — IMPORTANT: do not remove ----
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const publicRoutes = [
    '/login',
    '/signup',
    '/forgot-password',
    '/auth/callback',
  ]
  const isPublicRoute = publicRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route),
  )

  // ---- Redirect unauthenticated users to login ----
  if (!user && !isPublicRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // ---- Redirect authenticated users away from auth pages ----
  if (user && isPublicRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  // ---- No language cookie on this device yet: take the profile choice,
  //      or 'auto' so the profile is only read once per device ----
  if (user && !request.cookies.get(LOCALE_COOKIE)) {
    const { data, error } = await supabase
      .from('profiles')
      .select('locale')
      .eq('id', user.id)
      .single()
    const saved = error ? null : (data?.locale as string | null)
    const preference = isLocale(saved) ? saved : 'auto'
    // ---- Visible to this request's render and stored for the next ones ----
    request.cookies.set(LOCALE_COOKIE, preference)
    const response = NextResponse.next({ request })
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) => response.cookies.set(cookie))
    response.cookies.set(LOCALE_COOKIE, preference, {
      path: '/',
      maxAge: LOCALE_COOKIE_MAX_AGE,
      sameSite: 'lax',
    })
    return response
  }

  return supabaseResponse
}
