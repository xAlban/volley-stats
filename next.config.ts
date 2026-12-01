import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

// ---- next-intl without URL routing: locale comes from a cookie ----
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {}

export default withNextIntl(nextConfig)
