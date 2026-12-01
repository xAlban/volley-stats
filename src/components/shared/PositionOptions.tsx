'use client'

import { useTranslations } from 'next-intl'
import { POSITION_CODES } from '@/i18n/keys'

// ---- Position <option>s for a select: translated short code and name ----
export default function PositionOptions() {
  const t = useTranslations('positions')
  return (
    <>
      <option value="">{t('placeholder')}</option>
      {POSITION_CODES.map((code) => (
        <option key={code} value={code} title={t(`${code}.name`)}>
          {t(`${code}.short`)} · {t(`${code}.name`)}
        </option>
      ))}
    </>
  )
}
