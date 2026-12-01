'use client'

import { useTranslations } from 'next-intl'
import { StatDef, StatDetail, StatGroup } from '@/utils/statCatalog'

// ---- Translated texts of the statistic catalogue: labels, descriptions,
//      counted nouns, value basis and differences ----
export function useStatText() {
  const t = useTranslations('stats')

  return {
    label: (def: StatDef) => t(`${def.id}.label` as Parameters<typeof t>[0]),
    description: (def: StatDef) =>
      t(`${def.id}.description` as Parameters<typeof t>[0]),
    group: (group: StatGroup) => t(`groups.${group}`),
    // ---- "15 attacks" ----
    count: (def: StatDef, count: number) => t(`nouns.${def.noun}`, { count }),
    // ---- "attacks" (no number) ----
    noun: (def: StatDef) => t(`nounsBare.${def.noun}`),
    // ---- Basis of one value: "7 ++ · 4 + · 2 - · 2 / of 15 attacks" ----
    detail: (def: StatDef, detail: StatDetail) => {
      switch (detail.kind) {
        case 'quality':
          return t('detail.quality', {
            pp: detail.counts['++'],
            p: detail.counts['+'],
            m: detail.counts['-'],
            err: detail.counts['/'],
            total: t(`nouns.${def.noun}`, { count: detail.n }),
          })
        case 'rallies':
          return t('detail.rallies', {
            won: detail.won,
            total: t(`nouns.${def.noun}`, { count: detail.n }),
          })
        case 'points':
          return t('detail.points', { count: detail.total })
      }
    },
    // ---- Difference: percentage points for rates, per match for counts ----
    delta: (def: StatDef, d: number) => {
      const sign = d > 0 ? '+' : d < 0 ? '−' : '±'
      const a = Math.abs(d)
      switch (def.unit) {
        case 'pct':
        case 'signedPct':
          return t('delta.points', { sign, value: Math.round(a * 100) })
        case 'rating':
          return `${sign}${a.toFixed(2)}`
        case 'count':
          return t('delta.perMatch', {
            sign,
            value: Math.round(a * 10) / 10,
          })
      }
    },
  }
}

export type StatText = ReturnType<typeof useStatText>
