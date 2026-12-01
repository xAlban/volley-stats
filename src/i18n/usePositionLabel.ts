'use client'

import { useTranslations } from 'next-intl'
import { isPositionCode } from '@/i18n/keys'

// ---- Short translated label of a stored position code (OH → R4 in FR).
//      Unknown values are shown as stored ----
export function usePositionLabel() {
  const t = useTranslations('positions')
  return (position: string | null): string | null => {
    if (!position) return null
    return isPositionCode(position) ? t(`${position}.short`) : position
  }
}
