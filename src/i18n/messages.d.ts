import en from '../../messages/en.json'

// ---- Type-check every translation key against the English file ----
declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof en
  }
}
