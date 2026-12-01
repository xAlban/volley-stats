import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import StoreProvider from '@/store/provider'
import ThemeProvider from '@/components/theme/ThemeProvider'

export const maxDuration = 60

// ---- Self-hosted at build time: no font request at runtime ----
const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

// ---- Title / description in the user's language ----
export function generateMetadata(): Promise<Metadata> {
  return getTranslations('app').then((t) => ({
    title: 'Volley Stats',
    description: t('description'),
  }))
}

// ---- viewport-fit=cover so the mobile tab bar can use the safe area ----
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f5fa' },
    { media: '(prefers-color-scheme: dark)', color: '#14161d' },
  ],
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()
  return (
    // ---- next-themes sets the class before paint: suppress the mismatch ----
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* ---- Messages and locale are passed down from the request ---- */}
        <NextIntlClientProvider>
          <ThemeProvider>
            <StoreProvider>{children}</StoreProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
