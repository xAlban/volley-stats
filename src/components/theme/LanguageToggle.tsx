'use client'

import { useSyncExternalStore, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Languages } from 'lucide-react'
import { toast } from 'sonner'
import { setLocalePreference } from '@/app/actions/locale'
import {
  isLocalePreference,
  LOCALE_COOKIE,
  LocalePreference,
} from '@/i18n/config'
import { cn } from '@/lib/utils'

// ---- Current preference from the cookie ('auto' when not chosen) ----
function readPreference(): LocalePreference {
  const match = document.cookie
    .split('; ')
    .find((c) => c.startsWith(`${LOCALE_COOKIE}=`))
  const value = match?.split('=')[1]
  return isLocalePreference(value) ? value : 'auto'
}

// ---- Cookie changes come from our own action: re-read on every render ----
const subscribe = () => () => {}

interface LanguageToggleProps {
  // ---- Vertical stack for the collapsed sidebar ----
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

// ---- Segmented control: auto / English / Français ----
export default function LanguageToggle({
  orientation = 'horizontal',
  className,
}: LanguageToggleProps) {
  const t = useTranslations('language')
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  // ---- null during SSR: the cookie is only readable on the client ----
  const current = useSyncExternalStore(subscribe, readPreference, () => null)

  const options: { value: LocalePreference; label: string; title: string }[] = [
    { value: 'auto', label: '', title: t('auto') },
    { value: 'en', label: 'EN', title: 'English' },
    { value: 'fr', label: 'FR', title: 'Français' },
  ]

  const choose = (value: LocalePreference) => {
    if (value === current) return
    startTransition(() =>
      setLocalePreference(value)
        // ---- Re-render server side with the new messages ----
        .then(() => {
          router.refresh()
        })
        .catch(() => {
          toast.error(t('saveError'))
        }),
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label={t('label')}
      className={cn(
        'glass-inset inline-flex gap-0.5 rounded-xl p-0.5',
        orientation === 'vertical' ? 'flex-col' : 'flex-row',
        pending && 'opacity-60',
        className,
      )}
    >
      {options.map(({ value, label, title }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={current === value}
          title={title}
          disabled={pending}
          onClick={() => choose(value)}
          className={cn(
            'flex size-7 items-center justify-center rounded-[0.6rem] text-[0.7rem] font-semibold text-muted-foreground transition-colors hover:text-foreground',
            current === value && 'glass text-foreground',
          )}
        >
          {value === 'auto' ? <Languages className="size-3.5" /> : label}
          <span className="sr-only">{title}</span>
        </button>
      ))}
    </div>
  )
}
